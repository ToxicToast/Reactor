import { Processor } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { SocialPlatforms } from '@toxictoast/contracts-events';
import {
  INSTAGRAM_GRPC_CLIENT,
  INSTAGRAM_SERVICE_NAME,
  InstagramPermission,
  PUBLISHER_GRPC_CLIENT,
  PUBLISHING_SERVICE_NAME,
  PublisherPermission,
  TIK_TOK_SERVICE_NAME,
  TIKTOK_GRPC_CLIENT,
  TikTokPermission,
  YOU_TUBE_SERVICE_NAME,
  YOUTUBE_GRPC_CLIENT,
  YouTubePermission,
  type ClaimedClipTarget,
  type InstagramServiceClient,
  type PublishingServiceClient,
  type PurgeClipFilesResponse,
  type TikTokServiceClient,
  type YouTubeServiceClient,
} from '@toxictoast/contracts-grpc';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { GrpcServiceClient, TOKENS } from '@toxictoast/shared-nest';
import { CorrelationContext, errorMessage } from '@toxictoast/shared-system';
import type { Job } from 'bullmq';
import { firstValueFrom } from 'rxjs';
import { SystemJobProcessor } from '../common/processors/index.js';
import { CRONJOB_TOKENS } from '../constants/index.js';
import {
  PUBLISHING_LIMITS,
  PUBLISHING_MESSAGES,
  PUBLISHING_QUEUE,
  PublishingJobs,
} from './constants/index.js';
import type {
  ClipLinkResult,
  ClipPublishOutcome,
  ClipPublishResult,
} from './interfaces/index.js';

/**
 * Holt die fälligen Ziele aus dem publisher-service, lädt sie über die
 * Integration ihrer Plattform hoch und meldet das Ergebnis zurück. Die
 * Wiederholungen plant der publisher-service selbst. Nachts räumt er die
 * Dateien erledigter Clips aus S3.
 */
@Processor(PUBLISHING_QUEUE)
export class PublishingProcessor extends SystemJobProcessor {
  private readonly logger = new Logger(PublishingProcessor.name);
  private readonly publishing: GrpcServiceClient<PublishingServiceClient>;
  private readonly youtube: GrpcServiceClient<YouTubeServiceClient>;
  private readonly instagram: GrpcServiceClient<InstagramServiceClient>;
  private readonly tiktok: GrpcServiceClient<TikTokServiceClient>;

  constructor(
    @Inject(PUBLISHER_GRPC_CLIENT) publisherGrpc: ClientGrpc,
    @Inject(YOUTUBE_GRPC_CLIENT) youtubeGrpc: ClientGrpc,
    @Inject(INSTAGRAM_GRPC_CLIENT) instagramGrpc: ClientGrpc,
    @Inject(TIKTOK_GRPC_CLIENT) tiktokGrpc: ClientGrpc,
    @Inject(CRONJOB_TOKENS.ACTOR_ID) actorId: string,
    @Inject(TOKENS.DOMAIN_CONTEXT) ctx: DomainContext,
    correlations: CorrelationContext,
  ) {
    super(actorId, ctx, correlations);
    this.publishing = new GrpcServiceClient<PublishingServiceClient>(
      publisherGrpc,
      PUBLISHING_SERVICE_NAME,
    );
    this.youtube = new GrpcServiceClient<YouTubeServiceClient>(
      youtubeGrpc,
      YOU_TUBE_SERVICE_NAME,
    );
    this.instagram = new GrpcServiceClient<InstagramServiceClient>(
      instagramGrpc,
      INSTAGRAM_SERVICE_NAME,
    );
    this.tiktok = new GrpcServiceClient<TikTokServiceClient>(
      tiktokGrpc,
      TIK_TOK_SERVICE_NAME,
    );
  }

  protected async dispatch(job: Job): Promise<unknown> {
    switch (job.name) {
      case PublishingJobs.CLIPS_PUBLISH:
        return this.publishDue();
      case PublishingJobs.CLIPS_PURGE:
        return this.purgeFiles();
      case PublishingJobs.CLIPS_LINK:
        return this.linkTikTokPosts();
      default:
        return this.unknownJob(job);
    }
  }

  private async publishDue(): Promise<ClipPublishResult> {
    const { targets } = await firstValueFrom(
      this.publishing.service.claimDueClipTargets(
        { limit: PUBLISHING_LIMITS.CLAIM },
        this.metadataFor([PublisherPermission.PUBLISH]),
      ),
    );

    let published = 0;
    let failed = 0;
    for (const target of targets) {
      const outcome = await this.publish(target);
      if (outcome.remote_id) {
        await firstValueFrom(
          this.publishing.service.completeClipTarget(
            {
              id: target.clip_id,
              platform: target.platform,
              remote_id: outcome.remote_id,
            },
            this.metadataFor([PublisherPermission.PUBLISH]),
          ),
        );
        this.logger.log(
          `${target.platform} ${target.clip_id}: published as ${outcome.remote_id}`,
        );
        published += 1;
      } else {
        const error = outcome.error ?? PUBLISHING_MESSAGES.NO_RESULT;
        await firstValueFrom(
          this.publishing.service.failClipTarget(
            {
              id: target.clip_id,
              platform: target.platform,
              error,
              retryable: outcome.retryable,
            },
            this.metadataFor([PublisherPermission.PUBLISH]),
          ),
        );
        this.logger.warn(
          `${target.platform} ${target.clip_id} (attempt ${target.attempt}): ${error}`,
        );
        failed += 1;
      }
    }

    return { claimed: targets.length, published, failed };
  }

  private async purgeFiles(): Promise<PurgeClipFilesResponse> {
    const result = await firstValueFrom(
      this.publishing.service.purgeClipFiles(
        { limit: PUBLISHING_LIMITS.PURGE },
        this.metadataFor([PublisherPermission.CLIP_PURGE]),
      ),
    );
    if (result.purged > 0) {
      this.logger.log(`clip files purged: ${result.purged}`);
    }
    return result;
  }

  /** TikTok-Entwürfe werden erst durch das Posten in der App zum Post */
  private async linkTikTokPosts(): Promise<ClipLinkResult> {
    const { targets } = await firstValueFrom(
      this.publishing.service.listUnlinkedClipTargets(
        { platform: SocialPlatforms.TIKTOK, limit: PUBLISHING_LIMITS.LINK },
        this.metadataFor([PublisherPermission.PUBLISH]),
      ),
    );
    if (targets.length === 0) {
      return { open: 0, linked: 0 };
    }

    const { drafts } = await firstValueFrom(
      this.tiktok.service.resolveTikTokDrafts(
        { publish_ids: targets.map((target) => target.remote_id) },
        this.metadataFor([TikTokPermission.PUBLISH]),
      ),
    );

    let linked = 0;
    for (const target of targets) {
      const draft = drafts.find(
        (entry) => entry.publish_id === target.remote_id,
      );
      if (!draft?.post_id) {
        continue;
      }
      await firstValueFrom(
        this.publishing.service.linkClipTarget(
          {
            id: target.clip_id,
            platform: target.platform,
            post_remote_id: draft.post_id,
          },
          this.metadataFor([PublisherPermission.PUBLISH]),
        ),
      );
      this.logger.log(
        `${target.platform} ${target.clip_id}: linked to post ${draft.post_id}`,
      );
      linked += 1;
    }
    return { open: targets.length, linked };
  }

  /** ist die Integration selbst nicht erreichbar, lohnt ein späterer Versuch */
  private async publish(
    target: ClaimedClipTarget,
  ): Promise<ClipPublishOutcome> {
    try {
      switch (target.platform) {
        case SocialPlatforms.YOUTUBE:
          return await firstValueFrom(
            this.youtube.service.publishYouTubeVideo(
              {
                clip_id: target.clip_id,
                title: target.title ?? '',
                description: target.caption,
                privacy: target.privacy ?? '',
                size: target.size,
                media_url: target.media_url,
              },
              this.metadataFor([YouTubePermission.PUBLISH]),
            ),
          );
        case SocialPlatforms.INSTAGRAM:
          return await firstValueFrom(
            this.instagram.service.publishInstagramReel(
              {
                clip_id: target.clip_id,
                caption: target.caption,
                media_url: target.media_url,
              },
              this.metadataFor([InstagramPermission.PUBLISH]),
            ),
          );
        case SocialPlatforms.TIKTOK:
          return await firstValueFrom(
            this.tiktok.service.publishTikTokDraft(
              {
                clip_id: target.clip_id,
                mime_type: target.mime_type,
                size: target.size,
                media_url: target.media_url,
              },
              this.metadataFor([TikTokPermission.PUBLISH]),
            ),
          );
        default:
          return {
            error: `${PUBLISHING_MESSAGES.UNSUPPORTED} (${target.platform})`,
            retryable: false,
          };
      }
    } catch (error: unknown) {
      return { error: errorMessage(error), retryable: true };
    }
  }
}
