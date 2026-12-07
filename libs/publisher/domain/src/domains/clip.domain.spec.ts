import { createFixedTestContext } from '@toxictoast/shared-kernel/testing';
import { TIME_MS } from '@toxictoast/shared-types';
import type { ClipData } from '../data/index.js';
import { ClipFactory } from '../factories/index.js';
import type { ClipDomain } from './clip.domain.js';

let now = new Date('2026-12-05T12:00:00Z');
const ctx = createFixedTestContext('clip-1', () => now);
const PUBLISH_AT = new Date('2026-12-05T18:00:00Z');
const SIZE = 40 * 1024 * 1024;

const VALID: ClipData = {
  filename: ' clip-013.mp4 ',
  mime_type: 'video/mp4',
  size: SIZE,
  publish_at: PUBLISH_AT,
  targets: [
    {
      platform: 'youtube',
      title: ' Der Flamer war eine dumme Idee ',
      caption: null,
      privacy: 'public',
    },
    {
      platform: 'instagram',
      title: null,
      caption: ' #warhammer ',
      privacy: null,
    },
    { platform: 'tiktok', title: null, caption: null, privacy: null },
  ],
};

const after = (ms: number): Date => new Date(PUBLISH_AT.getTime() + ms);

describe('ClipDomain', () => {
  const factory = new ClipFactory(ctx);

  const released = (): ClipDomain => {
    const clip = factory.createDomain(VALID).value;
    clip.confirmUpload(SIZE);
    clip.release();
    clip.toEvents();
    return clip;
  };

  beforeEach(() => {
    now = new Date('2026-12-05T12:00:00Z');
  });

  it('creates a draft with a pending upload and trimmed texts', () => {
    const clip = factory.createDomain(VALID);

    expect(clip.isSuccess).toBe(true);
    expect(clip.value.toAnemic()).toMatchObject({
      filename: 'clip-013.mp4',
      object_key: 'clips/clip-1.mp4',
      upload_status: 'pending',
      status: 'draft',
    });
    expect(clip.value.toAnemic().targets[0]).toMatchObject({
      title: 'Der Flamer war eine dumme Idee',
      status: 'pending',
      attempts: 0,
    });
  });

  it.each([
    [{ mime_type: 'image/png' }],
    [{ size: 0 }],
    [{ targets: [] }],
    [{ targets: [VALID.targets[0], VALID.targets[0]] }],
    [{ targets: [{ ...VALID.targets[0], title: '   ' }] }],
    [{ targets: [{ ...VALID.targets[0], privacy: null }] }],
    [{ targets: [{ ...VALID.targets[2], caption: 'Hallo' }] }],
    [
      {
        targets: [
          {
            ...VALID.targets[1],
            caption: Array.from({ length: 31 }, (_, i) => `#tag${i}`).join(' '),
          },
        ],
      },
    ],
  ])('refuses %p', (override) => {
    const result = factory.createDomain({ ...VALID, ...override } as ClipData);

    expect(result.isFailure).toBe(true);
    expect(result.error.code).toBe('VALIDATION');
  });

  it('releases only after the upload is confirmed', () => {
    const clip = factory.createDomain(VALID).value;

    expect(clip.release().error.code).toBe('CONFLICT');
    expect(clip.confirmUpload(SIZE).isSuccess).toBe(true);
    expect(clip.release().isSuccess).toBe(true);
    expect(clip.toAnemic().status).toBe('queued');
  });

  it('is not due before publish_at nor as a draft', () => {
    const draft = factory.createDomain(VALID).value;
    draft.confirmUpload(SIZE);

    expect(draft.claim('youtube', after(TIME_MS.HOUR)).isFailure).toBe(true);
    expect(released().claim('youtube', after(-TIME_MS.MINUTE)).isFailure).toBe(
      true,
    );
  });

  it('claims a target with a lease and counts the attempt', () => {
    const clip = released();

    const claimed = clip.claim('youtube', after(0));

    expect(claimed.value).toMatchObject({
      status: 'publishing',
      attempts: 1,
      lease_expires_at: after(30 * TIME_MS.MINUTE),
    });
    expect(clip.toAnemic().status).toBe('processing');
    expect(clip.claim('youtube', after(TIME_MS.MINUTE)).isFailure).toBe(true);
    expect(
      clip.claim('youtube', after(31 * TIME_MS.MINUTE)).value.attempts,
    ).toBe(2);
  });

  it('retries a temporary failure later and gives up after four attempts', () => {
    const clip = released();
    let at = after(0);

    for (let attempt = 1; attempt <= 4; attempt++) {
      expect(clip.claim('instagram', at).isSuccess).toBe(true);
      clip.markFailed('instagram', 'timeout', true, at);
      at = new Date(at.getTime() + 30 * TIME_MS.MINUTE);
    }

    const target = clip.toAnemic().targets[1];
    expect(target).toMatchObject({
      status: 'failed',
      attempts: 4,
      last_error: 'timeout',
    });
  });

  it('fails at once on a permanent error and can be retried by hand', () => {
    const clip = released();
    clip.claim('instagram', after(0));
    clip.markFailed('instagram', 'token expired', false, after(0));

    expect(clip.toAnemic().targets[1].status).toBe('failed');
    expect(clip.retry('instagram').isSuccess).toBe(true);
    expect(clip.toAnemic().targets[1]).toMatchObject({
      status: 'pending',
      attempts: 0,
    });
  });

  it('derives the clip status from its targets', () => {
    const clip = released();
    clip.claim('youtube', after(0));
    clip.markPublished('youtube', 'video-1', after(0));
    clip.claim('instagram', after(0));
    clip.markFailed('instagram', 'not allowed', false, after(0));
    clip.claim('tiktok', after(0));
    clip.markPublished('tiktok', 'publish-1', after(0));

    expect(clip.toAnemic().status).toBe('partially_published');
    expect(clip.toAnemic().targets[0]).toMatchObject({
      status: 'published',
      remote_id: 'video-1',
      published_at: after(0),
    });
  });

  it('can only be changed or cancelled before anything started', () => {
    const clip = released();
    expect(clip.reschedule(after(TIME_MS.DAY)).isSuccess).toBe(true);
    clip.claim('youtube', after(TIME_MS.DAY));

    expect(clip.cancel().error.code).toBe('CONFLICT');
    expect(clip.reschedule(after(2 * TIME_MS.DAY)).error.code).toBe('CONFLICT');
  });

  it('raises events for every change', () => {
    const clip = factory.createDomain(VALID).value;
    clip.confirmUpload(SIZE);
    clip.release();

    expect(clip.toEvents().map((event) => event.event_name)).toEqual([
      'created',
      'upload_confirmed',
      'released',
    ]);
  });

  describe('purge', () => {
    it('removes the file of a cancelled clip right away', () => {
      const clip = factory.createDomain(VALID).value;
      clip.confirmUpload(SIZE);
      clip.cancel();

      expect(clip.purge(now).isSuccess).toBe(true);
      expect(clip.toAnemic().upload_status).toBe('purged');
    });

    it('waits a day before removing an upload that was never confirmed', () => {
      const clip = factory.createDomain(VALID).value;

      expect(
        clip.purge(new Date(now.getTime() + 23 * TIME_MS.HOUR)).isFailure,
      ).toBe(true);
      expect(clip.purge(new Date(now.getTime() + TIME_MS.DAY)).isSuccess).toBe(
        true,
      );
      expect(clip.confirmUpload(SIZE).isFailure).toBe(true);
    });

    it('keeps the file of a published clip for a week after the last target', () => {
      const clip = released();
      for (const platform of ['youtube', 'instagram', 'tiktok'] as const) {
        clip.claim(platform, after(0));
        clip.markPublished(platform, `${platform}-1`, after(0));
      }

      expect(clip.purge(after(6 * TIME_MS.DAY)).isFailure).toBe(true);
      expect(clip.purge(after(7 * TIME_MS.DAY)).isSuccess).toBe(true);
      expect(clip.purge(after(8 * TIME_MS.DAY)).isFailure).toBe(true);
    });

    it('never removes the file while a target can still be retried', () => {
      const clip = released();
      clip.claim('youtube', after(0));
      clip.markFailed('youtube', 'quotaExceeded', false, after(0));

      expect(clip.purge(after(365 * TIME_MS.DAY)).isFailure).toBe(true);
    });
  });

  describe('post links', () => {
    it('takes the remote id as post on youtube and instagram, not on tiktok', () => {
      const clip = released();
      for (const platform of ['youtube', 'instagram', 'tiktok'] as const) {
        clip.claim(platform, after(0));
        clip.markPublished(platform, `${platform}-1`, after(0));
      }

      const posts = clip.toAnemic().targets.map((target) => {
        return [target.platform, target.post_remote_id];
      });
      expect(posts).toEqual([
        ['youtube', 'youtube-1'],
        ['instagram', 'instagram-1'],
        ['tiktok', null],
      ]);
    });

    it('links the tiktok post once and only after publishing', () => {
      const clip = released();

      expect(clip.linkPost('tiktok', '7512345678901234567').isFailure).toBe(
        true,
      );

      clip.claim('tiktok', after(0));
      clip.markPublished('tiktok', 'v_inbox_file~v2.1', after(0));

      expect(clip.linkPost('tiktok', '7512345678901234567').isSuccess).toBe(
        true,
      );
      expect(clip.linkPost('tiktok', '7512345678901234568').isFailure).toBe(
        true,
      );
      expect(
        clip.toAnemic().targets.find((target) => target.platform === 'tiktok')
          ?.post_remote_id,
      ).toBe('7512345678901234567');
    });
  });

  describe('twitch stream', () => {
    it('takes the stream at creation and refuses anything but digits', () => {
      expect(
        factory
          .createDomain({ ...VALID, twitch_stream_id: '318322333543' })
          .value.toAnemic().twitch_stream_id,
      ).toBe('318322333543');
      expect(
        factory.createDomain(VALID).value.toAnemic().twitch_stream_id,
      ).toBeNull();
      expect(
        factory.createDomain({ ...VALID, twitch_stream_id: 'stream-1' })
          .isFailure,
      ).toBe(true);
    });

    it('assigns and removes the stream even after publishing', () => {
      const clip = released();
      clip.claim('youtube', after(0));
      clip.markPublished('youtube', 'video-1', after(0));

      expect(clip.assignStream('318322333543').isSuccess).toBe(true);
      expect(clip.toAnemic().twitch_stream_id).toBe('318322333543');
      expect(clip.assignStream(null).isSuccess).toBe(true);
      expect(clip.toAnemic().twitch_stream_id).toBeNull();
      expect(clip.assignStream('').isFailure).toBe(true);
    });
  });
});
