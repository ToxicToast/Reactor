import { TIME_MS } from '@toxictoast/shared-types';
import type { PostCheck, PostSnapshot } from '../interfaces/index.js';
import type { PostMetrics } from '../types/index.js';
import { windowsOf } from './windows-of.function.js';

const PUBLISHED = new Date('2026-11-01T18:00:00Z');
const REF = { platform: 'instagram', remote_id: 'reel-1' } as const;

const at = (ms: number): Date => new Date(PUBLISHED.getTime() + ms);

const metrics = (overrides: Partial<PostMetrics> = {}): PostMetrics => {
  return {
    views: null,
    likes: null,
    comments: null,
    shares: null,
    saves: null,
    reach: null,
    avg_watch_time_ms: null,
    total_watch_time_ms: null,
    avg_view_percentage: null,
    followers_gained: null,
    ...overrides,
  };
};

const snapshot = (
  ms: number,
  overrides: Partial<PostMetrics>,
): PostSnapshot => {
  return { post: REF, observed_at: at(ms), metrics: metrics(overrides) };
};

const check = (ms: number, failures = 0): PostCheck => {
  return { post: REF, checked_at: at(ms), failures, last_error: null };
};

const POST = { published_at: PUBLISHED, duration_seconds: 10 };

describe('windowsOf', () => {
  it('takes the last value before each window as a staircase', () => {
    const windows = windowsOf(
      POST,
      [
        snapshot(TIME_MS.HOUR, { views: 50, likes: 5 }),
        snapshot(2 * TIME_MS.DAY, { views: 200, likes: 10 }),
      ],
      check(40 * TIME_MS.DAY),
    );

    expect(windows.h24?.metrics.views).toBe(50);
    expect(windows.d7?.metrics.views).toBe(200);
    expect(windows.d30?.metrics.views).toBe(200);
    expect(windows.total).toMatchObject({
      observed_at: at(2 * TIME_MS.DAY),
      metrics: { views: 200 },
    });
  });

  it('leaves windows empty that lie before the first measurement', () => {
    const windows = windowsOf(
      POST,
      [snapshot(60 * TIME_MS.DAY, { views: 900 })],
      check(61 * TIME_MS.DAY),
    );

    expect(windows.h24).toBeNull();
    expect(windows.d7).toBeNull();
    expect(windows.d30).toBeNull();
    expect(windows.total?.metrics.views).toBe(900);
  });

  it('does not reach past the last successful check', () => {
    const windows = windowsOf(
      POST,
      [snapshot(TIME_MS.HOUR, { views: 50 })],
      check(3 * TIME_MS.DAY),
    );

    expect(windows.h24?.metrics.views).toBe(50);
    expect(windows.d7).toBeNull();
  });

  it('ends at the last snapshot after failed checks', () => {
    const windows = windowsOf(
      POST,
      [snapshot(TIME_MS.HOUR, { views: 50 })],
      check(40 * TIME_MS.DAY, 2),
    );

    expect(windows.h24).toBeNull();
    expect(windows.total?.metrics.views).toBe(50);
  });

  it('is empty without any measurement', () => {
    expect(windowsOf(POST, [], null)).toEqual({
      h24: null,
      d7: null,
      d30: null,
      total: null,
    });
  });

  it('derives engagement and prefers the measured view percentage', () => {
    const windows = windowsOf(
      POST,
      [
        snapshot(TIME_MS.HOUR, {
          views: 200,
          likes: 15,
          comments: 5,
          avg_watch_time_ms: 4000,
          avg_view_percentage: 41.5,
        }),
      ],
      check(TIME_MS.DAY),
    );

    expect(windows.total?.engagement).toBe(0.1);
    expect(windows.total?.retention).toBe(0.415);
  });

  it('computes retention from watch time and allows more than one', () => {
    const windows = windowsOf(
      POST,
      [snapshot(TIME_MS.HOUR, { views: 0, avg_watch_time_ms: 14000 })],
      check(TIME_MS.DAY),
    );

    expect(windows.total?.engagement).toBeNull();
    expect(windows.total?.retention).toBe(1.4);
  });
});
