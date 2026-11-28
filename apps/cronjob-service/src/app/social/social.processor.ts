import { Processor } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { SocialPlatforms } from '@toxictoast/contracts-events';
import {
  PUBLISHER_GRPC_CLIENT,
  PublisherPermission,
  SOCIAL_POST_SERVICE_NAME,
  YOU_TUBE_SERVICE_NAME,
  YOUTUBE_GRPC_CLIENT,
  YouTubePermission,
  type SocialPostServiceClient,
  type SyncYouTubePostMetricsResponse,
  type YouTubeServiceClient,
} from '@toxictoast/contracts-grpc';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { GrpcServiceClient, TOKENS } from '@toxictoast/shared-nest';
import { CorrelationContext } from '@toxictoast/shared-system';
import type { Job } from 'bullmq';
import { firstValueFrom } from 'rxjs';
import { SystemJobProcessor } from '../common/processors/index.js';
import { CRONJOB_TOKENS } from '../constants/index.js';
import {
  EMPTY_METRICS_SYNC,
  SOCIAL_QUEUE,
  SocialJobs,
} from './constants/index.js';
import { remoteIdsOf } from './functions/index.js';
import type { PostMetricsSyncResult } from './interfaces/index.js';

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

  constructor(
    @Inject(PUBLISHER_GRPC_CLIENT) publisherGrpc: ClientGrpc,
    @Inject(YOUTUBE_GRPC_CLIENT) youtubeGrpc: ClientGrpc,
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

    const youtube = await this.syncYouTube(
      remoteIdsOf(posts, SocialPlatforms.YOUTUBE),
    );
    if (youtube.observed > 0 || youtube.failed > 0) {
      this.logger.log(
        `YouTube metrics: ${youtube.observed} observed, ${youtube.failed} failed`,
      );
    }

    return { due: posts.length, youtube };
  }

  private async syncYouTube(
    remoteIds: Array<string>,
  ): Promise<SyncYouTubePostMetricsResponse> {
    if (remoteIds.length === 0) {
      return EMPTY_METRICS_SYNC;
    }
    return firstValueFrom(
      this.youtube.service.syncYouTubePostMetrics(
        { remote_ids: remoteIds },
        this.metadataFor([YouTubePermission.SYNC]),
      ),
    );
  }
}
