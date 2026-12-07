import { status } from '@grpc/grpc-js';
import {
  GetAccountTimelineUseCase,
  GetClipReportUseCase,
  GetPostPatternsUseCase,
  GetPostReportUseCase,
  ListPostReportsUseCase,
  ListReportAccountsUseCase,
  PostReportReader,
} from '@toxictoast/publisher-application';
import {
  clipData,
  InMemoryAccountRepository,
  InMemoryAccountSnapshotRepository,
  InMemoryClipRepository,
  InMemoryPostCheckRepository,
  InMemoryPostRepository,
  InMemoryPostSnapshotRepository,
  post,
  postMetrics,
  TEST_NOW,
} from '@toxictoast/publisher-application/testing';
import { ClipFactory } from '@toxictoast/publisher-domain';
import { createFixedTestContext } from '@toxictoast/shared-kernel/testing';
import {
  grpcCode,
  TestActorProvider,
  testActor,
} from '@toxictoast/shared-grpc/testing';
import { ReportGrpcController } from './report-grpc.controller.js';

const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';

describe('ReportGrpcController', () => {
  let actors: TestActorProvider;
  let clipId: string;
  let controller: ReportGrpcController;

  beforeEach(async () => {
    const accounts = new InMemoryAccountRepository();
    const accountSnapshots = new InMemoryAccountSnapshotRepository();
    const posts = new InMemoryPostRepository();
    const snapshots = new InMemoryPostSnapshotRepository();
    const checks = new InMemoryPostCheckRepository(posts);
    const reader = new PostReportReader(snapshots, checks);

    const entry = post('video-1', { published_at: TEST_NOW });
    await posts.save(entry);
    await snapshots.record({
      post: entry,
      observed_at: TEST_NOW,
      metrics: postMetrics({ views: 0, likes: 0, comments: null }),
    });

    const clips = new InMemoryClipRepository();
    const clip = new ClipFactory(
      createFixedTestContext(CLIP_ID, () => TEST_NOW),
    ).createDomain(clipData()).value;
    clip.confirmUpload(clipData().size);
    clip.release();
    clip.claim('youtube', TEST_NOW);
    clip.markPublished('youtube', 'video-1', TEST_NOW);
    clip.toEvents();
    clipId = (await clips.save(clip.toAnemic())).id;

    actors = new TestActorProvider(testActor(['publisher.report.read']));
    const postReport = new GetPostReportUseCase(posts, snapshots, checks);
    controller = new ReportGrpcController(
      new ListReportAccountsUseCase(accounts, accountSnapshots),
      new GetAccountTimelineUseCase(accounts, accountSnapshots),
      new ListPostReportsUseCase(posts, reader),
      postReport,
      new GetPostPatternsUseCase(posts, reader),
      new GetClipReportUseCase(clips, postReport),
      actors,
    );
  });

  it('keeps zero apart from not measured', async () => {
    const response = await controller.listPostReports({
      filter: undefined,
      sort: { window: 'total', metric: 'views' },
      limit: 0,
      offset: 0,
    });

    expect(response.total).toBe(1);
    const total = response.items[0].windows?.total;
    expect(total?.metrics?.views).toBe(0);
    expect(total?.metrics?.comments).toBeUndefined();
    expect(total?.engagement).toBeUndefined();
    expect(response.items[0].windows?.h24).toBeUndefined();
  });

  it('refuses an unknown window, platform or too large page', async () => {
    await expect(
      grpcCode(
        controller.listPostReports({
          filter: undefined,
          sort: { window: 'd90', metric: 'views' },
          limit: 0,
          offset: 0,
        }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
    await expect(
      grpcCode(
        controller.getPostReport({ platform: 'myspace', remote_id: 'x' }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
    await expect(
      grpcCode(
        controller.listPostReports({
          filter: undefined,
          sort: undefined,
          limit: 500,
          offset: 0,
        }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });

  it('requires a measure for patterns', async () => {
    await expect(
      grpcCode(
        controller.getPostPatterns({ filter: undefined, measure: undefined }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });

  it('reports an unknown post as not found', async () => {
    await expect(
      grpcCode(
        controller.getPostReport({ platform: 'youtube', remote_id: 'missing' }),
      ),
    ).resolves.toBe(status.NOT_FOUND);
  });

  it('requires the report permission', async () => {
    actors.actor = testActor(['publisher.sync']);

    await expect(grpcCode(controller.listReportAccounts())).resolves.toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('reports a clip across its platforms', async () => {
    const response = await controller.getClipReport({ id: clipId });

    expect(response.targets).toEqual([
      expect.objectContaining({
        platform: 'youtube',
        post_remote_id: 'video-1',
        report: expect.objectContaining({
          post: expect.objectContaining({ remote_id: 'video-1' }),
        }),
      }),
      expect.objectContaining({
        platform: 'instagram',
        post_remote_id: undefined,
        report: undefined,
      }),
    ]);
    await expect(
      grpcCode(controller.getClipReport({ id: 'kaputt' })),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });
});
