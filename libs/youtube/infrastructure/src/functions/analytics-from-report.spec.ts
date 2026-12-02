import { analyticsFromReport } from './analytics-from-report.function.js';

const HEADERS = [
  { name: 'views' },
  { name: 'averageViewDuration' },
  { name: 'averageViewPercentage' },
  { name: 'estimatedMinutesWatched' },
  { name: 'shares' },
  { name: 'subscribersGained' },
  { name: 'subscribersLost' },
];

describe('analyticsFromReport', () => {
  it('converts units and nets the subscribers', () => {
    expect(
      analyticsFromReport({
        columnHeaders: HEADERS,
        rows: [[302, 10, 41.5, 13, 4, 5, 2]],
      }),
    ).toEqual({
      avg_watch_time_ms: 10000,
      total_watch_time_ms: 780000,
      avg_view_percentage: 41.5,
      shares: 4,
      followers_gained: 3,
    });
  });

  it('maps by header name and not by position', () => {
    expect(
      analyticsFromReport({
        columnHeaders: [{ name: 'shares' }, { name: 'views' }],
        rows: [[7, 100]],
      })?.shares,
    ).toBe(7);
  });

  it('treats a row of zeros as no measurement', () => {
    expect(
      analyticsFromReport({
        columnHeaders: HEADERS,
        rows: [[0, 0, 0, 0, 0, 0, 0]],
      }),
    ).toBeNull();
  });

  it('returns null without rows', () => {
    expect(analyticsFromReport({ columnHeaders: HEADERS })).toBeNull();
  });

  it('leaves followers empty when one side is missing', () => {
    expect(
      analyticsFromReport({
        columnHeaders: [{ name: 'views' }, { name: 'subscribersGained' }],
        rows: [[10, 3]],
      }),
    ).toBeNull();
  });
});
