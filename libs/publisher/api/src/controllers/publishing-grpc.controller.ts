import { Controller } from '@nestjs/common';
import {
  PublisherPermission,
  PublishingServiceControllerMethods,
  type ClaimDueClipTargetsRequest,
  type ClaimDueClipTargetsResponse,
  type ClipTargetRequest,
  type CompleteClipTargetRequest,
  type FailClipTargetRequest,
  type ListScheduledClipsRequest,
  type ListScheduledClipsResponse,
  type PublishingServiceController,
  type PurgeClipFilesRequest,
  type PurgeClipFilesResponse,
  type RequestClipUploadRequest,
  type RequestClipUploadResponse,
  type RescheduleClipRequest,
  type ScheduledClipIdRequest,
  type ScheduledClipResponse,
  type UpdateClipTargetsRequest,
  type LinkClipTargetRequest,
  type ListUnlinkedClipTargetsRequest,
  type ListUnlinkedClipTargetsResponse,
  AssignClipStreamRequest,
} from '@toxictoast/contracts-grpc';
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
import type { ClipAnemic } from '@toxictoast/publisher-domain';
import {
  parseId,
  requireDate,
  requirePermission,
  unwrap,
} from '@toxictoast/shared-grpc';
import { ActorProvider, type Result } from '@toxictoast/shared-kernel';
import {
  clipTargetDataOf,
  reportPageOf,
  reportPlatformOf,
} from '../functions/index.js';
import { ClipGrpcMapper } from '../mappers/index.js';

@Controller()
@PublishingServiceControllerMethods()
export class PublishingGrpcController implements PublishingServiceController {
  private readonly mapper = new ClipGrpcMapper();

  constructor(
    private readonly requestUploadUseCase: RequestClipUploadUseCase,
    private readonly confirmUploadUseCase: ConfirmClipUploadUseCase,
    private readonly releaseUseCase: ReleaseClipUseCase,
    private readonly rescheduleUseCase: RescheduleClipUseCase,
    private readonly updateTargetsUseCase: UpdateClipTargetsUseCase,
    private readonly cancelUseCase: CancelClipUseCase,
    private readonly retryTargetUseCase: RetryClipTargetUseCase,
    private readonly assignStreamUseCase: AssignClipStreamUseCase,
    private readonly listUseCase: ListClipsUseCase,
    private readonly getUseCase: GetClipUseCase,
    private readonly claimUseCase: ClaimDueTargetsUseCase,
    private readonly completeUseCase: CompleteClipTargetUseCase,
    private readonly failUseCase: FailClipTargetUseCase,
    private readonly purgeUseCase: PurgeClipFilesUseCase,
    private readonly listUnlinkedUseCase: ListUnlinkedTargetsUseCase,
    private readonly linkUseCase: LinkClipTargetUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async requestClipUpload(
    request: RequestClipUploadRequest,
  ): Promise<RequestClipUploadResponse> {
    this.requireManage();
    const output = unwrap(
      await this.requestUploadUseCase.execute({
        filename: request.filename,
        mime_type: request.mime_type,
        size: request.size,
        publish_at: requireDate(request.publish_at, 'publish_at'),
        targets: request.targets.map(clipTargetDataOf),
        twitch_stream_id: request.twitch_stream_id ?? null,
      }),
    );
    return {
      clip: this.mapper.clip(output.clip),
      upload_url: output.upload_url,
      expires_in: output.expires_in,
    };
  }

  async confirmClipUpload(
    request: ScheduledClipIdRequest,
  ): Promise<ScheduledClipResponse> {
    this.requireManage();
    return this.respond(
      await this.confirmUploadUseCase.execute({ id: this.idOf(request.id) }),
    );
  }

  async releaseClip(
    request: ScheduledClipIdRequest,
  ): Promise<ScheduledClipResponse> {
    this.requireManage();
    return this.respond(
      await this.releaseUseCase.execute({ id: this.idOf(request.id) }),
    );
  }

  async rescheduleClip(
    request: RescheduleClipRequest,
  ): Promise<ScheduledClipResponse> {
    this.requireManage();
    return this.respond(
      await this.rescheduleUseCase.execute({
        id: this.idOf(request.id),
        publish_at: requireDate(request.publish_at, 'publish_at'),
      }),
    );
  }

  async updateClipTargets(
    request: UpdateClipTargetsRequest,
  ): Promise<ScheduledClipResponse> {
    this.requireManage();
    return this.respond(
      await this.updateTargetsUseCase.execute({
        id: this.idOf(request.id),
        targets: request.targets.map(clipTargetDataOf),
      }),
    );
  }

  async cancelClip(
    request: ScheduledClipIdRequest,
  ): Promise<ScheduledClipResponse> {
    this.requireManage();
    return this.respond(
      await this.cancelUseCase.execute({ id: this.idOf(request.id) }),
    );
  }

  async retryClipTarget(
    request: ClipTargetRequest,
  ): Promise<ScheduledClipResponse> {
    this.requireManage();
    return this.respond(
      await this.retryTargetUseCase.execute({
        id: this.idOf(request.id),
        platform: reportPlatformOf(request.platform, 'platform'),
      }),
    );
  }

  async assignClipStream(
    request: AssignClipStreamRequest,
  ): Promise<ScheduledClipResponse> {
    this.requireManage();
    return this.respond(
      await this.assignStreamUseCase.execute({
        id: this.idOf(request.id),
        twitch_stream_id: request.twitch_stream_id ?? null,
      }),
    );
  }

  async listScheduledClips(
    request: ListScheduledClipsRequest,
  ): Promise<ListScheduledClipsResponse> {
    this.requireManage();
    const clips = unwrap(
      await this.listUseCase.execute(
        reportPageOf(request.limit, request.offset),
      ),
    );
    return { clips: clips.map((clip) => this.mapper.clip(clip)) };
  }

  async getScheduledClip(
    request: ScheduledClipIdRequest,
  ): Promise<ScheduledClipResponse> {
    this.requireManage();
    return this.respond(
      await this.getUseCase.execute({ id: this.idOf(request.id) }),
    );
  }

  async claimDueClipTargets(
    request: ClaimDueClipTargetsRequest,
  ): Promise<ClaimDueClipTargetsResponse> {
    requirePermission(this.actors.current(), PublisherPermission.PUBLISH);
    const { limit } = reportPageOf(request.limit, 0);
    const targets = unwrap(await this.claimUseCase.execute({ limit }));
    return { targets: targets.map((target) => this.mapper.claimed(target)) };
  }

  async completeClipTarget(
    request: CompleteClipTargetRequest,
  ): Promise<ScheduledClipResponse> {
    requirePermission(this.actors.current(), PublisherPermission.PUBLISH);
    return this.respond(
      await this.completeUseCase.execute({
        id: this.idOf(request.id),
        platform: reportPlatformOf(request.platform, 'platform'),
        remote_id: request.remote_id,
      }),
    );
  }

  async failClipTarget(
    request: FailClipTargetRequest,
  ): Promise<ScheduledClipResponse> {
    requirePermission(this.actors.current(), PublisherPermission.PUBLISH);
    return this.respond(
      await this.failUseCase.execute({
        id: this.idOf(request.id),
        platform: reportPlatformOf(request.platform, 'platform'),
        error: request.error,
        retryable: request.retryable,
      }),
    );
  }

  async purgeClipFiles(
    request: PurgeClipFilesRequest,
  ): Promise<PurgeClipFilesResponse> {
    requirePermission(this.actors.current(), PublisherPermission.CLIP_PURGE);
    const { limit } = reportPageOf(request.limit, 0);
    return unwrap(await this.purgeUseCase.execute({ limit }));
  }

  async listUnlinkedClipTargets(
    request: ListUnlinkedClipTargetsRequest,
  ): Promise<ListUnlinkedClipTargetsResponse> {
    requirePermission(this.actors.current(), PublisherPermission.PUBLISH);
    const { limit } = reportPageOf(request.limit, 0);
    const targets = unwrap(
      await this.listUnlinkedUseCase.execute({
        platform: reportPlatformOf(request.platform, 'platform'),
        limit,
      }),
    );
    return { targets };
  }

  async linkClipTarget(
    request: LinkClipTargetRequest,
  ): Promise<ScheduledClipResponse> {
    requirePermission(this.actors.current(), PublisherPermission.PUBLISH);
    return this.respond(
      await this.linkUseCase.execute({
        id: this.idOf(request.id),
        platform: reportPlatformOf(request.platform, 'platform'),
        post_remote_id: request.post_remote_id,
      }),
    );
  }

  private requireManage(): void {
    requirePermission(this.actors.current(), PublisherPermission.CLIP_MANAGE);
  }

  private idOf(id: string) {
    return parseId<'Clip'>(id);
  }

  private respond(result: Result<ClipAnemic>): ScheduledClipResponse {
    return { clip: this.mapper.clip(unwrap(result)) };
  }
}
