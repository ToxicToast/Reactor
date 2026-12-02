import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  createTestContext,
  FakeTikTokAccountSource,
  FakeTikTokVideoSource,
  InMemoryTikTokAccountRepository,
  OPEN_ID,
  tiktokAccountAnemic,
  tiktokVideo,
} from '../testing/index.js';
import { SyncTikTokAccountUseCase } from './sync-tiktok-account.usecase.js';
import { SyncTikTokPostMetricsUseCase } from './sync-tiktok-post-metrics.usecase.js';
import { SyncTikTokPostsUseCase } from './sync-tiktok-posts.usecase.js';

describe('TikTok sync', () => {
  let accounts: InMemoryTikTokAccountRepository;
  let videos: FakeTikTokVideoSource;
  let outbox: InMemoryOutbox;
  let account: SyncTikTokAccountUseCase;
  let posts: SyncTikTokPostsUseCase;
  let metrics: SyncTikTokPostMetricsUseCase;

  beforeEach(async () => {
    const ctx = createTestContext();
    const uow = new ImmediateUnitOfWork();
    accounts = new InMemoryTikTokAccountRepository();
    videos = new FakeTikTokVideoSource();
    outbox = new InMemoryOutbox();
    account = new SyncTikTokAccountUseCase(
      accounts,
      new FakeTikTokAccountSource(),
      outbox,
      uow,
      ctx,
    );
    posts = new SyncTikTokPostsUseCase(accounts, videos, outbox, uow, ctx);
    metrics = new SyncTikTokPostMetricsUseCase(
      accounts,
      videos,
      outbox,
      uow,
      ctx,
    );
    await accounts.save(tiktokAccountAnemic('account-1'));
  });

  it('reports the account with followers and video count', async () => {
    const result = await account.execute();

    expect(result.value).toEqual({ observed: 1 });
    expect(outbox.events[0]).toMatchObject({
      event_namespace: 'social.account',
      event_name: 'observed',
      payload: {
        platform: 'tiktok',
        remote_id: OPEN_ID,
        handle: 'toxictoast',
        display_name: 'ToxicToast',
        url: 'https://www.tiktok.com/@toxictoast',
        followers: 120,
        media_count: 25,
      },
    });
  });

  it('imports every public video with the counts tiktok knows', async () => {
    videos.posts.push(tiktokVideo('video-1'), tiktokVideo('video-2'));

    const result = await posts.execute();

    expect(result.value).toEqual({ observed: 2 });
    expect(outbox.events[0]).toMatchObject({
      event_namespace: 'social.post',
      payload: {
        platform: 'tiktok',
        remote_id: 'video-1',
        account_remote_id: OPEN_ID,
        url: 'https://www.tiktok.com/@toxictoast/video/video-1',
        duration_seconds: 42,
        metrics: {
          views: 310,
          likes: 12,
          comments: 2,
          shares: 1,
          saves: null,
          reach: null,
          avg_watch_time_ms: null,
        },
      },
    });
  });

  it('marks videos that tiktok no longer returns as failed', async () => {
    videos.posts.push(tiktokVideo('video-1'));

    const result = await metrics.execute({ remote_ids: ['video-1', 'gone'] });

    expect(result.value).toEqual({ observed: 1, failed: 1 });
    expect(videos.requested).toEqual([['video-1', 'gone']]);
    expect(outbox.events[1]).toMatchObject({
      event_namespace: 'social.post',
      event_name: 'check_failed',
      payload: { platform: 'tiktok', remote_id: 'gone' },
    });
  });

  it('does nothing without a connected account', async () => {
    accounts.items.clear();

    const result = await metrics.execute({ remote_ids: ['video-1'] });

    expect(result.value).toEqual({ observed: 0, failed: 0 });
    expect(outbox.events).toHaveLength(0);
  });
});
