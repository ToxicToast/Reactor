import type { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { CorrelationContext } from '@toxictoast/shared-system';
import { UnrecoverableError, type Job } from 'bullmq';
import { of, throwError } from 'rxjs';
import { PublishingProcessor } from './publishing.processor.js';

const ACTOR_ID = '0192f3a0-0000-7000-8000-0000000000c0';
const CID = '01a16a00-0000-7000-8000-000000000001';
const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';
const YOUTUBE_TARGET = {
  clip_id: CLIP_ID,
  platform: 'youtube',
  attempt: 1,
  title: 'Der Flamer',
  caption: 'Beschreibung',
  privacy: 'private',
  filename: 'clip.mp4',
  mime_type: 'video/mp4',
  size: 1000,
  media_url: 'https://storage.test/download/clips/clip.mp4',
};
const INSTAGRAM_TARGET = {
  ...YOUTUBE_TARGET,
  platform: 'instagram',
  title: undefined,
  caption: 'Der Flamer #wow',
  privacy: undefined,
};
const TIKTOK_TARGET = {
  ...INSTAGRAM_TARGET,
  platform: 'tiktok',
};
const UNKNOWN_TARGET = {
  ...INSTAGRAM_TARGET,
  platform: 'mastodon',
};
const PUBLISH_JOB = { name: 'clips.publish' } as Job;

describe('PublishingProcessor', () => {
  let claimDueClipTargets: jest.Mock;
  let completeClipTarget: jest.Mock;
  let failClipTarget: jest.Mock;
  let publishYouTubeVideo: jest.Mock;
  let publishInstagramReel: jest.Mock;
  let publishTikTokDraft: jest.Mock;
  let purgeClipFiles: jest.Mock;
  let listUnlinkedClipTargets: jest.Mock;
  let linkClipTarget: jest.Mock;
  let resolveTikTokDrafts: jest.Mock;
  let processor: PublishingProcessor;

  beforeEach(() => {
    claimDueClipTargets = jest
      .fn()
      .mockReturnValue(of({ targets: [YOUTUBE_TARGET] }));
    completeClipTarget = jest.fn().mockReturnValue(of({}));
    failClipTarget = jest.fn().mockReturnValue(of({}));
    publishYouTubeVideo = jest
      .fn()
      .mockReturnValue(of({ remote_id: 'video-1', retryable: false }));
    publishInstagramReel = jest
      .fn()
      .mockReturnValue(of({ remote_id: 'media-1', retryable: false }));
    publishTikTokDraft = jest
      .fn()
      .mockReturnValue(
        of({ remote_id: 'v_inbox_file~v2.1', retryable: false }),
      );
    purgeClipFiles = jest.fn().mockReturnValue(of({ purged: 2 }));
    listUnlinkedClipTargets = jest.fn().mockReturnValue(
      of({
        targets: [
          {
            clip_id: CLIP_ID,
            platform: 'tiktok',
            remote_id: 'v_inbox_file~v2.1',
          },
          {
            clip_id: CLIP_ID,
            platform: 'tiktok',
            remote_id: 'v_inbox_file~v2.2',
          },
        ],
      }),
    );
    linkClipTarget = jest.fn().mockReturnValue(of({}));
    resolveTikTokDrafts = jest.fn().mockReturnValue(
      of({
        drafts: [
          { publish_id: 'v_inbox_file~v2.1', post_id: '7512345678901234567' },
          { publish_id: 'v_inbox_file~v2.2' },
        ],
      }),
    );
    const publisher = {
      getService: () => ({
        claimDueClipTargets,
        completeClipTarget,
        failClipTarget,
        purgeClipFiles,
        listUnlinkedClipTargets,
        linkClipTarget,
      }),
    } as unknown as ClientGrpc;
    const youtube = {
      getService: () => ({ publishYouTubeVideo }),
    } as unknown as ClientGrpc;
    const instagram = {
      getService: () => ({ publishInstagramReel }),
    } as unknown as ClientGrpc;
    const tiktok = {
      getService: () => ({ publishTikTokDraft, resolveTikTokDrafts }),
    } as unknown as ClientGrpc;
    const ctx = { id: { generate: () => CID } } as unknown as DomainContext;
    processor = new PublishingProcessor(
      publisher,
      youtube,
      instagram,
      tiktok,
      ACTOR_ID,
      ctx,
      new CorrelationContext(),
    );
  });

  it('uploads a youtube target and completes it', async () => {
    const result = await processor.process(PUBLISH_JOB);

    expect(result).toEqual({ claimed: 1, published: 1, failed: 0 });
    expect(claimDueClipTargets.mock.calls[0][0]).toEqual({ limit: 3 });
    expect(publishYouTubeVideo.mock.calls[0][0]).toEqual({
      clip_id: CLIP_ID,
      title: 'Der Flamer',
      description: 'Beschreibung',
      privacy: 'private',
      size: 1000,
      media_url: 'https://storage.test/download/clips/clip.mp4',
    });
    expect(completeClipTarget.mock.calls[0][0]).toEqual({
      id: CLIP_ID,
      platform: 'youtube',
      remote_id: 'video-1',
    });
    expect(failClipTarget).not.toHaveBeenCalled();
  });

  it('publishes an instagram target as reel', async () => {
    claimDueClipTargets.mockReturnValue(of({ targets: [INSTAGRAM_TARGET] }));

    const result = await processor.process(PUBLISH_JOB);

    expect(result).toEqual({ claimed: 1, published: 1, failed: 0 });
    expect(publishInstagramReel.mock.calls[0][0]).toEqual({
      clip_id: CLIP_ID,
      caption: 'Der Flamer #wow',
      media_url: 'https://storage.test/download/clips/clip.mp4',
    });
    expect(completeClipTarget.mock.calls[0][0]).toEqual({
      id: CLIP_ID,
      platform: 'instagram',
      remote_id: 'media-1',
    });
  });

  it('sends a tiktok target as draft into the inbox', async () => {
    claimDueClipTargets.mockReturnValue(of({ targets: [TIKTOK_TARGET] }));

    const result = await processor.process(PUBLISH_JOB);

    expect(result).toEqual({ claimed: 1, published: 1, failed: 0 });
    expect(publishTikTokDraft.mock.calls[0][0]).toEqual({
      clip_id: CLIP_ID,
      mime_type: 'video/mp4',
      size: 1000,
      media_url: 'https://storage.test/download/clips/clip.mp4',
    });
    expect(completeClipTarget.mock.calls[0][0]).toEqual({
      id: CLIP_ID,
      platform: 'tiktok',
      remote_id: 'v_inbox_file~v2.1',
    });
  });

  it('passes the retry hint of the integration on', async () => {
    publishYouTubeVideo.mockReturnValue(
      of({ error: '403 quotaExceeded', retryable: false }),
    );

    const result = await processor.process(PUBLISH_JOB);

    expect(result).toEqual({ claimed: 1, published: 0, failed: 1 });
    expect(failClipTarget.mock.calls[0][0]).toEqual({
      id: CLIP_ID,
      platform: 'youtube',
      error: '403 quotaExceeded',
      retryable: false,
    });
  });

  it('retries later when the integration cannot be reached', async () => {
    publishYouTubeVideo.mockReturnValue(
      throwError(() => new Error('14 UNAVAILABLE: No connection established')),
    );

    await processor.process(PUBLISH_JOB);

    expect(failClipTarget.mock.calls[0][0]).toMatchObject({
      error: '14 UNAVAILABLE: No connection established',
      retryable: true,
    });
  });

  it('fails platforms without an integration permanently', async () => {
    claimDueClipTargets.mockReturnValue(of({ targets: [UNKNOWN_TARGET] }));

    await processor.process(PUBLISH_JOB);

    expect(publishYouTubeVideo).not.toHaveBeenCalled();
    expect(publishInstagramReel).not.toHaveBeenCalled();
    expect(publishTikTokDraft).not.toHaveBeenCalled();
    expect(failClipTarget.mock.calls[0][0]).toMatchObject({
      platform: 'mastodon',
      retryable: false,
    });
  });

  it('does nothing when no target is due', async () => {
    claimDueClipTargets.mockReturnValue(of({ targets: [] }));

    const result = await processor.process(PUBLISH_JOB);

    expect(result).toEqual({ claimed: 0, published: 0, failed: 0 });
    expect(publishYouTubeVideo).not.toHaveBeenCalled();
  });

  it('calls each service with only its publish permission', async () => {
    claimDueClipTargets.mockReturnValue(
      of({ targets: [YOUTUBE_TARGET, INSTAGRAM_TARGET, TIKTOK_TARGET] }),
    );

    await processor.process(PUBLISH_JOB);

    const claim = claimDueClipTargets.mock.calls[0][1] as Metadata;
    const youtube = publishYouTubeVideo.mock.calls[0][1] as Metadata;
    const instagram = publishInstagramReel.mock.calls[0][1] as Metadata;
    const tiktok = publishTikTokDraft.mock.calls[0][1] as Metadata;
    expect(claim.get('x-actor-type')).toEqual(['system']);
    expect(claim.get('x-actor-permissions')).toEqual(['publisher.publish']);
    expect(youtube.get('x-actor-permissions')).toEqual(['youtube.publish']);
    expect(instagram.get('x-actor-permissions')).toEqual(['instagram.publish']);
    expect(tiktok.get('x-actor-permissions')).toEqual(['tiktok.publish']);
    expect(youtube.get('x-correlation-id')).toEqual([CID]);
  });

  it('purges clip files at night with only the purge permission', async () => {
    const result = await processor.process({ name: 'clips.purge' } as Job);

    expect(result).toEqual({ purged: 2 });
    expect(purgeClipFiles.mock.calls[0][0]).toEqual({ limit: 100 });
    const metadata = purgeClipFiles.mock.calls[0][1] as Metadata;
    expect(metadata.get('x-actor-permissions')).toEqual([
      'publisher.clip.purge',
    ]);
    expect(claimDueClipTargets).not.toHaveBeenCalled();
  });

  it('links tiktok drafts that were posted in the app', async () => {
    const result = await processor.process({ name: 'clips.link' } as Job);

    expect(result).toEqual({ open: 2, linked: 1 });
    expect(listUnlinkedClipTargets.mock.calls[0][0]).toEqual({
      platform: 'tiktok',
      limit: 20,
    });
    expect(resolveTikTokDrafts.mock.calls[0][0]).toEqual({
      publish_ids: ['v_inbox_file~v2.1', 'v_inbox_file~v2.2'],
    });
    expect(linkClipTarget.mock.calls).toHaveLength(1);
    expect(linkClipTarget.mock.calls[0][0]).toEqual({
      id: CLIP_ID,
      platform: 'tiktok',
      post_remote_id: '7512345678901234567',
    });
  });

  it('does not ask tiktok when nothing is open', async () => {
    listUnlinkedClipTargets.mockReturnValue(of({ targets: [] }));

    const result = await processor.process({ name: 'clips.link' } as Job);

    expect(result).toEqual({ open: 0, linked: 0 });
    expect(resolveTikTokDrafts).not.toHaveBeenCalled();
  });

  it('does not retry unknown jobs', async () => {
    await expect(
      processor.process({ name: 'unknown' } as Job),
    ).rejects.toBeInstanceOf(UnrecoverableError);
  });
});
