import type { Metadata } from '@grpc/grpc-js';
import type { ClientGrpc } from '@nestjs/microservices';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { CorrelationContext } from '@toxictoast/shared-system';
import { UnrecoverableError, type Job } from 'bullmq';
import { of } from 'rxjs';
import { SocialProcessor } from './social.processor.js';

const ACTOR_ID = '0192f3a0-0000-7000-8000-0000000000c0';
const CID = '01a16a00-0000-7000-8000-000000000001';
const PUBLISHED_AT = '2026-11-27T18:00:00.000Z';

describe('SocialProcessor', () => {
  let listDuePosts: jest.Mock;
  let syncYouTubePostMetrics: jest.Mock;
  let syncInstagramPostMetrics: jest.Mock;
  let syncTikTokPostMetrics: jest.Mock;
  let processor: SocialProcessor;

  beforeEach(() => {
    listDuePosts = jest.fn().mockReturnValue(
      of({
        posts: [
          {
            platform: 'youtube',
            remote_id: 'video-1',
            published_at: PUBLISHED_AT,
          },
          {
            platform: 'instagram',
            remote_id: 'reel-1',
            published_at: PUBLISHED_AT,
          },
          {
            platform: 'tiktok',
            remote_id: 'clip-1',
            published_at: PUBLISHED_AT,
          },
          {
            platform: 'youtube',
            remote_id: 'video-2',
            published_at: PUBLISHED_AT,
          },
        ],
      }),
    );
    syncYouTubePostMetrics = jest
      .fn()
      .mockReturnValue(of({ observed: 1, failed: 1 }));
    syncInstagramPostMetrics = jest
      .fn()
      .mockReturnValue(of({ observed: 1, failed: 0 }));
    syncTikTokPostMetrics = jest
      .fn()
      .mockReturnValue(of({ observed: 1, failed: 0 }));
    const publisher = {
      getService: () => ({ listDuePosts }),
    } as unknown as ClientGrpc;
    const youtube = {
      getService: () => ({ syncYouTubePostMetrics }),
    } as unknown as ClientGrpc;
    const instagram = {
      getService: () => ({ syncInstagramPostMetrics }),
    } as unknown as ClientGrpc;
    const tiktok = {
      getService: () => ({ syncTikTokPostMetrics }),
    } as unknown as ClientGrpc;
    const ctx = { id: { generate: () => CID } } as unknown as DomainContext;
    processor = new SocialProcessor(
      publisher,
      youtube,
      instagram,
      tiktok,
      ACTOR_ID,
      ctx,
      new CorrelationContext(),
    );
  });

  it('hands each platform only its own posts', async () => {
    const result = await processor.process({
      name: 'post-metrics.sync',
    } as Job);

    expect(syncYouTubePostMetrics.mock.calls[0][0]).toEqual({
      remote_ids: ['video-1', 'video-2'],
    });
    expect(syncInstagramPostMetrics.mock.calls[0][0]).toEqual({
      remote_ids: ['reel-1'],
    });
    expect(syncTikTokPostMetrics.mock.calls[0][0]).toEqual({
      remote_ids: ['clip-1'],
    });
    expect(result).toEqual({
      due: 4,
      youtube: { observed: 1, failed: 1 },
      instagram: { observed: 1, failed: 0 },
      tiktok: { observed: 1, failed: 0 },
    });
  });

  it('does not call a platform when nothing is due there', async () => {
    listDuePosts.mockReturnValue(of({ posts: [] }));

    const result = await processor.process({
      name: 'post-metrics.sync',
    } as Job);

    expect(syncYouTubePostMetrics).not.toHaveBeenCalled();
    expect(syncInstagramPostMetrics).not.toHaveBeenCalled();
    expect(syncTikTokPostMetrics).not.toHaveBeenCalled();
    expect(result).toEqual({
      due: 0,
      youtube: { observed: 0, failed: 0 },
      instagram: { observed: 0, failed: 0 },
      tiktok: { observed: 0, failed: 0 },
    });
  });

  it('asks each service with only its own sync permission', async () => {
    await processor.process({ name: 'post-metrics.sync' } as Job);

    const publisherMetadata = listDuePosts.mock.calls[0][1] as Metadata;
    const youtubeMetadata = syncYouTubePostMetrics.mock.calls[0][1] as Metadata;
    const instagramMetadata = syncInstagramPostMetrics.mock
      .calls[0][1] as Metadata;
    const tiktokMetadata = syncTikTokPostMetrics.mock.calls[0][1] as Metadata;
    expect(publisherMetadata.get('x-actor-permissions')).toEqual([
      'publisher.sync',
    ]);
    expect(youtubeMetadata.get('x-actor-permissions')).toEqual([
      'youtube.sync',
    ]);
    expect(instagramMetadata.get('x-actor-permissions')).toEqual([
      'instagram.sync',
    ]);
    expect(tiktokMetadata.get('x-actor-permissions')).toEqual(['tiktok.sync']);
    expect(tiktokMetadata.get('x-actor-type')).toEqual(['system']);
  });

  it('does not retry unknown jobs', async () => {
    await expect(
      processor.process({ name: 'unknown' } as Job),
    ).rejects.toBeInstanceOf(UnrecoverableError);
  });
});
