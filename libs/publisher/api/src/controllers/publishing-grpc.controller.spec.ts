import { status } from '@grpc/grpc-js';
import {
  CancelClipUseCase,
  ClaimDueTargetsUseCase,
  CompleteClipTargetUseCase,
  ConfirmClipUploadUseCase,
  FailClipTargetUseCase,
  GetClipUseCase,
  ListClipsUseCase,
  PurgeClipFilesUseCase,
  ReleaseClipUseCase,
  RequestClipUploadUseCase,
  RescheduleClipUseCase,
  RetryClipTargetUseCase,
  UpdateClipTargetsUseCase,
  LinkClipTargetUseCase,
  ListUnlinkedTargetsUseCase,
  AssignClipStreamUseCase,
} from '@toxictoast/publisher-application';
import {
  InMemoryClipRepository,
  InMemoryPostRepository,
  TEST_NOW,
} from '@toxictoast/publisher-application/testing';
import { createFixedTestContext } from '@toxictoast/shared-kernel/testing';
import { ClipFactory } from '@toxictoast/publisher-domain';
import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryFileStorage,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  grpcCode,
  TestActorProvider,
  testActor,
} from '@toxictoast/shared-grpc/testing';
import { PublishingGrpcController } from './publishing-grpc.controller.js';

const UPLOAD = {
  filename: 'clip-013.mp4',
  mime_type: 'video/mp4',
  size: 40 * 1024 * 1024,
  publish_at: TEST_NOW.toISOString(),
  targets: [
    { platform: 'youtube', title: 'Der Flamer', privacy: 'public' },
    { platform: 'tiktok' },
  ],
};
const CLIP_ID = '0192f3a0-0000-7000-8000-000000000d01';

describe('PublishingGrpcController', () => {
  let actors: TestActorProvider;
  let storage: InMemoryFileStorage;
  let controller: PublishingGrpcController;

  beforeEach(() => {
    const ctx = createFixedTestContext(CLIP_ID, () => TEST_NOW);
    const factory = new ClipFactory(ctx);
    const clips = new InMemoryClipRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    storage = new InMemoryFileStorage();
    actors = new TestActorProvider(testActor(['publisher.clip.manage']));
    const posts = new InMemoryPostRepository();
    controller = new PublishingGrpcController(
      new RequestClipUploadUseCase(factory, clips, storage, persistence),
      new ConfirmClipUploadUseCase(factory, clips, storage, persistence),
      new ReleaseClipUseCase(factory, clips, persistence),
      new RescheduleClipUseCase(factory, clips, persistence),
      new UpdateClipTargetsUseCase(factory, clips, persistence),
      new CancelClipUseCase(factory, clips, persistence),
      new RetryClipTargetUseCase(factory, clips, persistence),
      new AssignClipStreamUseCase(factory, clips, persistence),
      new ListClipsUseCase(clips),
      new GetClipUseCase(clips),
      new ClaimDueTargetsUseCase(factory, clips, storage, persistence, ctx),
      new CompleteClipTargetUseCase(factory, clips, persistence, posts, ctx),
      new FailClipTargetUseCase(factory, clips, persistence, ctx),
      new PurgeClipFilesUseCase(factory, clips, storage, persistence, ctx),
      new ListUnlinkedTargetsUseCase(clips, ctx),
      new LinkClipTargetUseCase(factory, clips, persistence, posts),
      actors,
    );
  });

  it('creates, confirms, releases and hands the targets to the cronjob', async () => {
    const created = await controller.requestClipUpload(UPLOAD);
    const id = created.clip?.id ?? '';
    expect(created.upload_url).toContain('https://storage.test/upload/');

    storage.files.set(`clips/${id}.mp4`, {
      size: UPLOAD.size,
      mime_type: UPLOAD.mime_type,
    });
    await controller.confirmClipUpload({ id });
    const released = await controller.releaseClip({ id });
    expect(released.clip?.status).toBe('queued');

    actors.actor = testActor(['publisher.publish']);
    const claimed = await controller.claimDueClipTargets({ limit: 0 });
    expect(claimed.targets.map((target) => target.platform)).toEqual([
      'youtube',
      'tiktok',
    ]);
    expect(claimed.targets[1].title).toBeUndefined();

    const done = await controller.completeClipTarget({
      id,
      platform: 'youtube',
      remote_id: 'video-1',
    });
    expect(done.clip?.targets[0]).toMatchObject({
      status: 'published',
      remote_id: 'video-1',
    });
  });

  it('refuses an unknown privacy, platform or date', async () => {
    await expect(
      grpcCode(
        controller.requestClipUpload({
          ...UPLOAD,
          targets: [{ platform: 'youtube', title: 'x', privacy: 'secret' }],
        }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
    await expect(
      grpcCode(
        controller.requestClipUpload({
          ...UPLOAD,
          targets: [{ platform: 'myspace' }],
        }),
      ),
    ).resolves.toBe(status.INVALID_ARGUMENT);
    await expect(
      grpcCode(controller.requestClipUpload({ ...UPLOAD, publish_at: 'bald' })),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });

  it('keeps managing and publishing apart', async () => {
    await expect(
      grpcCode(controller.claimDueClipTargets({ limit: 0 })),
    ).resolves.toBe(status.PERMISSION_DENIED);

    actors.actor = testActor(['publisher.publish']);
    await expect(
      grpcCode(controller.listScheduledClips({ limit: 0, offset: 0 })),
    ).resolves.toBe(status.PERMISSION_DENIED);
  });

  it('purges files with the purge permission only', async () => {
    const created = await controller.requestClipUpload(UPLOAD);
    const id = created.clip?.id ?? '';
    await controller.cancelClip({ id });

    actors.actor = testActor(['publisher.publish']);
    await expect(
      grpcCode(controller.purgeClipFiles({ limit: 0 })),
    ).resolves.toBe(status.PERMISSION_DENIED);

    actors.actor = testActor(['publisher.clip.purge']);
    await expect(controller.purgeClipFiles({ limit: 0 })).resolves.toEqual({
      purged: 1,
    });
    expect(storage.deleted).toHaveLength(1);
  });

  it('assigns a clip to a twitch stream and refuses ids that are no stream id', async () => {
    const created = await controller.requestClipUpload({
      ...UPLOAD,
      twitch_stream_id: '318322333543',
    });
    const id = created.clip?.id ?? '';
    expect(created.clip?.twitch_stream_id).toBe('318322333543');

    const removed = await controller.assignClipStream({ id });
    expect(removed.clip?.twitch_stream_id).toBeUndefined();

    await expect(
      grpcCode(controller.assignClipStream({ id, twitch_stream_id: 'abc' })),
    ).resolves.toBe(status.INVALID_ARGUMENT);
  });
});
