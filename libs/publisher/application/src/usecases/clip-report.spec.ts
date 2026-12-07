import {
  ClipFactory,
  type ClipAnemic,
  type ClipId,
} from '@toxictoast/publisher-domain';
import {
  clipData,
  createTestContext,
  InMemoryClipRepository,
  InMemoryPostCheckRepository,
  InMemoryPostRepository,
  InMemoryPostSnapshotRepository,
  post,
  TEST_NOW,
} from '../testing/index.js';
import { GetClipReportUseCase } from './get-clip-report.usecase.js';
import { GetPostReportUseCase } from './get-post-report.usecase.js';

describe('GetClipReportUseCase', () => {
  let clips: InMemoryClipRepository;
  let posts: InMemoryPostRepository;
  let report: GetClipReportUseCase;
  let clip: ClipAnemic;

  beforeEach(async () => {
    clips = new InMemoryClipRepository();
    posts = new InMemoryPostRepository();
    const snapshots = new InMemoryPostSnapshotRepository();
    report = new GetClipReportUseCase(
      clips,
      new GetPostReportUseCase(
        posts,
        snapshots,
        new InMemoryPostCheckRepository(posts),
      ),
    );

    const domain = new ClipFactory(createTestContext()).createDomain(
      clipData(),
    ).value;
    domain.confirmUpload(clipData().size);
    domain.release();
    domain.claim('youtube', TEST_NOW);
    domain.markPublished('youtube', 'video-1', TEST_NOW);
    domain.toEvents();
    clip = await clips.save(domain.toAnemic());
  });

  it('shows the synced post of a linked target', async () => {
    await posts.save(post('video-1'));

    const result = await report.execute({ id: clip.id });

    expect(result.value.targets).toEqual([
      expect.objectContaining({
        platform: 'youtube',
        post_remote_id: 'video-1',
        report: expect.objectContaining({
          post: expect.objectContaining({ remote_id: 'video-1' }),
        }),
      }),
      expect.objectContaining({
        platform: 'instagram',
        post_remote_id: null,
        report: null,
      }),
    ]);
  });

  it('leaves the report empty until the post is synced', async () => {
    const result = await report.execute({ id: clip.id });

    expect(result.value.targets[0]).toMatchObject({
      post_remote_id: 'video-1',
      report: null,
    });
  });

  it('fails for an unknown clip', async () => {
    const result = await report.execute({
      id: '0192f3a0-0000-7000-8000-00000000ffff' as ClipId,
    });

    expect(result.isFailure).toBe(true);
  });
});
