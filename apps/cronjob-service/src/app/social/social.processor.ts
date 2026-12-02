import { Processor } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { SocialPlatforms } from '@toxictoast/contracts-events';
import {
  INSTAGRAM_GRPC_CLIENT,
  INSTAGRAM_SERVICE_NAME,
  InstagramPermission,
  PUBLISHER_GRPC_CLIENT,
  PublisherPermission,
  SOCIAL_POST_SERVICE_NAME,
  TIK_TOK_SERVICE_NAME,
  TIKTOK_GRPC_CLIENT,
  TikTokPermission,
  YOU_TUBE_SERVICE_NAME,
  YOUTUBE_GRPC_CLIENT,
  YouTubePermission,
  type InstagramServiceClient,
  type SocialPostServiceClient,
  type TikTokServiceClient,
  type YouTubeServiceClient,
} from '@toxictoast/contracts-grpc';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { GrpcServiceClient, TOKENS } from '@toxictoast/shared-nest';
import { CorrelationContext } from '@toxictoast/shared-system';
import type { Job } from 'bullmq';
import { firstValueFrom, type Observable } from 'rxjs';
import { SystemJobProcessor } from '../common/processors/index.js';
import { CRONJOB_TOKENS } from '../constants/index.js';
import {
  EMPTY_METRICS_SYNC,
  SOCIAL_QUEUE,
  SocialJobs,
} from './constants/index.js';
import { remoteIdsOf } from './functions/index.js';
import type {
  PlatformMetricsSync,
  PostMetricsSyncResult,
} from './interfaces/index.js';

/**
 * Fragt den publisher-service, welche Posts fällig sind, und verteilt sie an
 * die Integration ihrer Plattform. Ein Job für alle Plattformen, damit sich
 * die Plattformen das Paket aus ListDuePosts nicht gegenseitig wegnehmen.
 */
@Processor(SOCIAL_QUEUE)
export class SocialProcessor extends SystemJobProcessor {
  private readonly logger = new Logger(SocialProcessor.name);
  private readonly publisher: GrpcServiceClient<SocialPostServiceClient>;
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
    this.publisher = new GrpcServiceClient<SocialPostServiceClient>(
      publisherGrpc,
      SOCIAL_POST_SERVICE_NAME,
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
      case SocialJobs.POST_METRICS_SYNC:
        return this.syncPostMetrics();
      default:
        return this.unknownJob(job);
    }
  }

  private async syncPostMetrics(): Promise<PostMetricsSyncResult> {
    const { posts } = await firstValueFrom(
      this.publisher.service.listDuePosts(
        {},
        this.metadataFor([PublisherPermission.SYNC]),
      ),
    );

    const youtube = await this.syncPlatform(
      SocialPlatforms.YOUTUBE,
      remoteIdsOf(posts, SocialPlatforms.YOUTUBE),
      (remoteIds) => {
        return this.youtube.service.syncYouTubePostMetrics(
          { remote_ids: remoteIds },
          this.metadataFor([YouTubePermission.SYNC]),
        );
      },
    );
    const instagram = await this.syncPlatform(
      SocialPlatforms.INSTAGRAM,
      remoteIdsOf(posts, SocialPlatforms.INSTAGRAM),
      (remoteIds) => {
        return this.instagram.service.syncInstagramPostMetrics(
          { remote_ids: remoteIds },
          this.metadataFor([InstagramPermission.SYNC]),
        );
      },
    );
    const tiktok = await this.syncPlatform(
      SocialPlatforms.TIKTOK,
      remoteIdsOf(posts, SocialPlatforms.TIKTOK),
      (remoteIds) => {
        return this.tiktok.service.syncTikTokPostMetrics(
          { remote_ids: remoteIds },
          this.metadataFor([TikTokPermission.SYNC]),
        );
      },
    );

    return { due: posts.length, youtube, instagram, tiktok };
  }

  /** ohne fällige Posts wird die Plattform gar nicht erst gefragt */
  private async syncPlatform(
    platform: string,
    remoteIds: Array<string>,
    sync: (remoteIds: Array<string>) => Observable<PlatformMetricsSync>,
  ): Promise<PlatformMetricsSync> {
    if (remoteIds.length === 0) {
      return EMPTY_METRICS_SYNC;
    }
    const response = await firstValueFrom(sync(remoteIds));
    if (response.observed > 0 || response.failed > 0) {
      this.logger.log(
        `${platform} metrics: ${response.observed} observed, ${response.failed} failed`,
      );
    }
    return response;
  }
}
