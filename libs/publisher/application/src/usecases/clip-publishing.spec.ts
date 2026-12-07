import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryFileStorage,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  ClipFactory,
  type ClipAnemic,
  type ClipData,
} from '@toxictoast/publisher-domain';
import { TIME_MS } from '@toxictoast/shared-types';
import {
  clipData,
  createTestContext,
  InMemoryClipRepository,
  InMemoryPostRepository,
  post,
  TEST_NOW,
} from '../testing/index.js';
import { ClaimDueTargetsUseCase } from './claim-due-targets.usecase.js';
import { CompleteClipTargetUseCase } from './complete-clip-target.usecase.js';
import { FailClipTargetUseCase } from './fail-clip-target.usecase.js';

describe('Clip publishing', () => {
  let clips: InMemoryClipRepository;
  let claim: ClaimDueTargetsUseCase;
  let complete: CompleteClipTargetUseCase;
  let fail: FailClipTargetUseCase;
  let factory: ClipFactory;
  let posts: InMemoryPostRepository;

  const releasedClip = async (data: ClipData): Promise<ClipAnemic> => {
    const clip = factory.createDomain(data).value;
    clip.confirmUpload(data.size);
    clip.release();
    clip.toEvents();
    return clips.save(clip.toAnemic());
  };

  beforeEach(() => {
    const ctx = createTestContext();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    factory = new ClipFactory(ctx);
    clips = new InMemoryClipRepository();
    claim = new ClaimDueTargetsUseCase(
      factory,
      clips,
      new InMemoryFileStorage(),
      persistence,
      ctx,
    );
    posts = new InMemoryPostRepository();
    complete = new CompleteClipTargetUseCase(
      factory,
      clips,
      persistence,
      posts,
      ctx,
    );
    fail = new FailClipTargetUseCase(factory, clips, persistence, ctx);
  });

  it('claims every due target with what the integration needs', async () => {
    const clip = await releasedClip(clipData());

    const claimed = await claim.execute({ limit: 10 });

    expect(claimed.value).toHaveLength(2);
    expect(claimed.value[0]).toMatchObject({
      clip_id: clip.id,
      platform: 'youtube',
      attempt: 1,
      title: 'Der Flamer war eine dumme Idee',
      privacy: 'public',
      media_url: `https://storage.test/download/${clip.object_key}`,
    });
    expect((await claim.execute({ limit: 10 })).value).toEqual([]);
  });

  it('leaves clips that are not yet due', async () => {
    await releasedClip(
      clipData({ publish_at: new Date(TEST_NOW.getTime() + TIME_MS.HOUR) }),
    );

    expect((await claim.execute({ limit: 10 })).value).toEqual([]);
  });

  it('records published and failed targets', async () => {
    const clip = await releasedClip(clipData());
    await claim.execute({ limit: 10 });

    await complete.execute({
      id: clip.id,
      platform: 'youtube',
      remote_id: 'video-1',
    });
    const result = await fail.execute({
      id: clip.id,
      platform: 'instagram',
      error: 'token expired',
      retryable: false,
    });

    expect(result.value.status).toBe('partially_published');
    expect(result.value.targets[0]).toMatchObject({
      status: 'published',
      remote_id: 'video-1',
    });
  });

  it('refuses a result for a target that was never claimed', async () => {
    const clip = await releasedClip(clipData());

    const result = await complete.execute({
      id: clip.id,
      platform: 'youtube',
      remote_id: 'video-1',
    });

    expect(result.error.code).toBe('CONFLICT');
  });

  it('marks an already synced post as published by the publisher', async () => {
    const clip = await releasedClip(clipData());
    await posts.save(post('video-1'));
    await claim.execute({ limit: 10 });

    await complete.execute({
      id: clip.id,
      platform: 'youtube',
      remote_id: 'video-1',
    });

    expect(
      (await posts.find({ platform: 'youtube', remote_id: 'video-1' }))?.origin,
    ).toBe('published');
  });
});
