import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  createTestContext,
  FakeInstagramAccountSource,
  FakeInstagramInsightsSource,
  FakeInstagramMediaSource,
  INSTAGRAM_ID,
  instagramAccountAnemic,
  instagramMedia,
  InMemoryInstagramAccountRepository,
} from '../testing/index.js';
import { SyncInstagramAccountUseCase } from './sync-instagram-account.usecase.js';
import { SyncInstagramPostMetricsUseCase } from './sync-instagram-post-metrics.usecase.js';
import { SyncInstagramPostsUseCase } from './sync-instagram-posts.usecase.js';

describe('Instagram sync', () => {
  let accounts: InMemoryInstagramAccountRepository;
  let media: FakeInstagramMediaSource;
  let insights: FakeInstagramInsightsSource;
  let outbox: InMemoryOutbox;
  let account: SyncInstagramAccountUseCase;
  let posts: SyncInstagramPostsUseCase;
  let metrics: SyncInstagramPostMetricsUseCase;

  beforeEach(async () => {
    const ctx = createTestContext();
    const uow = new ImmediateUnitOfWork();
    accounts = new InMemoryInstagramAccountRepository();
    media = new FakeInstagramMediaSource();
    insights = new FakeInstagramInsightsSource();
    outbox = new InMemoryOutbox();
    account = new SyncInstagramAccountUseCase(
      accounts,
      new FakeInstagramAccountSource(),
      outbox,
      uow,
      ctx,
    );
    posts = new SyncInstagramPostsUseCase(
      accounts,
      media,
      insights,
      outbox,
      uow,
      ctx,
    );
    metrics = new SyncInstagramPostMetricsUseCase(
      accounts,
      media,
      insights,
      outbox,
      uow,
      ctx,
    );
    await accounts.save(instagramAccountAnemic('account-1'));
  });

  it('reports the account with followers and media count', async () => {
    const result = await account.execute();

    expect(result.value).toEqual({ observed: 1 });
    expect(outbox.events[0]).toMatchObject({
      event_namespace: 'social.account',
      event_name: 'observed',
      payload: {
        platform: 'instagram',
        remote_id: INSTAGRAM_ID,
        handle: 'toxictoastttv',
        display_name: 'ToxicToast',
        url: 'https://www.instagram.com/toxictoastttv',
        followers: 80,
        media_count: 30,
      },
    });
  });

  it('imports every post and fills insights where they exist', async () => {
    media.posts.push(instagramMedia('reel-1'), instagramMedia('post-1'));
    insights.values.set('reel-1', {
      views: 225,
      reach: 180,
      saves: 3,
      shares: 2,
      avg_watch_time_ms: 3884,
      total_watch_time_ms: 773056,
      followers_gained: null,
    });

    const result = await posts.execute();

    expect(result.value).toEqual({ observed: 2 });
    expect(outbox.events[0]).toMatchObject({
      event_namespace: 'social.post',
      payload: {
        platform: 'instagram',
        remote_id: 'reel-1',
        account_remote_id: INSTAGRAM_ID,
        url: 'https://www.instagram.com/reel/reel-1/',
        duration_seconds: null,
        metrics: {
          views: 225,
          likes: 5,
          comments: 1,
          saves: 3,
          avg_watch_time_ms: 3884,
          avg_view_percentage: null,
        },
      },
    });
    expect(outbox.events[1]).toMatchObject({
      payload: { remote_id: 'post-1', metrics: { views: null, likes: 5 } },
    });
  });

  it('marks media that meta no longer returns as failed', async () => {
    media.posts.push(instagramMedia('reel-1'));

    const result = await metrics.execute({ remote_ids: ['reel-1', 'gone'] });

    expect(result.value).toEqual({ observed: 1, failed: 1 });
    expect(outbox.events[1]).toMatchObject({
      event_namespace: 'social.post',
      event_name: 'check_failed',
      payload: { platform: 'instagram', remote_id: 'gone' },
    });
  });

  it('does nothing without a connected account', async () => {
    accounts.items.clear();

    const result = await metrics.execute({ remote_ids: ['reel-1'] });

    expect(result.value).toEqual({ observed: 0, failed: 0 });
    expect(outbox.events).toHaveLength(0);
  });
});
