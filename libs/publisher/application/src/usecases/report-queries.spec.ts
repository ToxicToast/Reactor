import { TIME_MS } from '@toxictoast/shared-types';
import { Platforms } from '@toxictoast/publisher-domain';
import { PostReportReader } from '../services/index.js';
import {
  account,
  InMemoryAccountRepository,
  InMemoryAccountSnapshotRepository,
  InMemoryPostCheckRepository,
  InMemoryPostRepository,
  InMemoryPostSnapshotRepository,
  post,
  postMetrics,
  TEST_NOW,
} from '../testing/index.js';
import { GetAccountTimelineUseCase } from './get-account-timeline.usecase.js';
import { GetPostReportUseCase } from './get-post-report.usecase.js';
import { ListPostReportsUseCase } from './list-post-reports.usecase.js';
import { ListReportAccountsUseCase } from './list-report-accounts.usecase.js';
import { GetPostPatternsUseCase } from './get-post-patterns.usecase.js';

const after = (published: Date, ms: number): Date => {
  return new Date(published.getTime() + ms);
};

const NO_FILTER = {
  platform: null,
  account_remote_id: null,
  published_from: null,
  published_to: null,
};

describe('Report queries', () => {
  let accounts: InMemoryAccountRepository;
  let accountSnapshots: InMemoryAccountSnapshotRepository;
  let posts: InMemoryPostRepository;
  let snapshots: InMemoryPostSnapshotRepository;
  let checks: InMemoryPostCheckRepository;

  const measured = async (
    remoteId: string,
    published: Date,
    views: number,
  ): Promise<void> => {
    const entry = post(remoteId, { published_at: published });
    await posts.save(entry);
    await snapshots.record({
      post: entry,
      observed_at: after(published, TIME_MS.HOUR),
      metrics: postMetrics({ views }),
    });
    await checks.save({
      post: entry,
      checked_at: after(published, 40 * TIME_MS.DAY),
      failures: 0,
      last_error: null,
    });
  };

  beforeEach(() => {
    accounts = new InMemoryAccountRepository();
    accountSnapshots = new InMemoryAccountSnapshotRepository();
    posts = new InMemoryPostRepository();
    snapshots = new InMemoryPostSnapshotRepository();
    checks = new InMemoryPostCheckRepository(posts);
  });

  it('lists accounts with their latest state', async () => {
    await accounts.save(account('channel-1'));
    await accountSnapshots.record({
      account: { platform: Platforms.YOUTUBE, remote_id: 'channel-1' },
      observed_at: TEST_NOW,
      metrics: { followers: 22, media_count: 120 },
    });

    const result = await new ListReportAccountsUseCase(
      accounts,
      accountSnapshots,
    ).execute();

    expect(result.value[0].latest?.metrics).toEqual({
      followers: 22,
      media_count: 120,
    });
  });

  it('fails for an unknown account timeline', async () => {
    const result = await new GetAccountTimelineUseCase(
      accounts,
      accountSnapshots,
    ).execute({ platform: Platforms.YOUTUBE, remote_id: 'missing' });

    expect(result.isFailure).toBe(true);
    expect(result.error.code).toBe('NOT_FOUND');
  });

  it('ranks by a window, puts unmeasured posts last and pages', async () => {
    const day = (n: number): Date => {
      return new Date(TEST_NOW.getTime() - n * TIME_MS.DAY);
    };
    await measured('low', day(50), 10);
    await measured('high', day(45), 500);
    await posts.save(post('never', { published_at: day(1) }));

    const list = new ListPostReportsUseCase(
      posts,
      new PostReportReader(snapshots, checks),
    );
    const ranked = await list.execute({
      filter: NO_FILTER,
      sort: { window: 'd7', metric: 'views' },
      limit: 2,
      offset: 0,
    });

    expect(ranked.value.total).toBe(3);
    expect(ranked.value.items.map((report) => report.post.remote_id)).toEqual([
      'high',
      'low',
    ]);

    const newest = await list.execute({
      filter: NO_FILTER,
      sort: null,
      limit: 10,
      offset: 0,
    });
    expect(newest.value.items[0].post.remote_id).toBe('never');
    expect(newest.value.items[0].windows.total).toBeNull();
  });

  it('returns one post with windows and its full history', async () => {
    const published = new Date(TEST_NOW.getTime() - 50 * TIME_MS.DAY);
    await measured('video-1', published, 80);

    const result = await new GetPostReportUseCase(
      posts,
      snapshots,
      checks,
    ).execute({ platform: Platforms.YOUTUBE, remote_id: 'video-1' });

    expect(result.value.windows.h24?.metrics.views).toBe(80);
    expect(result.value.snapshots).toHaveLength(1);
    expect(result.value.check?.failures).toBe(0);
  });

  it('groups the chosen measure into patterns', async () => {
    const published = new Date(TEST_NOW.getTime() - 50 * TIME_MS.DAY);
    await measured('video-1', published, 80);
    await measured('video-2', published, 120);

    const result = await new GetPostPatternsUseCase(
      posts,
      new PostReportReader(snapshots, checks),
    ).execute({
      filter: NO_FILTER,
      measure: { window: 'total', metric: 'views' },
    });

    const busy = result.value.weekday.find((bucket) => bucket.posts > 0);
    expect(busy).toMatchObject({ posts: 2, measured: 2, average: 100 });
  });
});
