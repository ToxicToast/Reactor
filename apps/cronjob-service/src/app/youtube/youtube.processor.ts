import { Processor } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import {
  YOU_TUBE_SERVICE_NAME,
  YOUTUBE_GRPC_CLIENT,
  YouTubePermission,
  type SyncYouTubeAccountResponse,
  type SyncYouTubePostsResponse,
  type YouTubeServiceClient,
} from '@toxictoast/contracts-grpc';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { GrpcServiceClient, TOKENS } from '@toxictoast/shared-nest';
import { CorrelationContext } from '@toxictoast/shared-system';
import type { Job } from 'bullmq';
import { firstValueFrom } from 'rxjs';
import { SystemJobProcessor } from '../common/processors/index.js';
import { CRONJOB_TOKENS } from '../constants/index.js';
import { YOUTUBE_QUEUE, YouTubeJobs } from './constants/index.js';

@Processor(YOUTUBE_QUEUE)
export class YouTubeProcessor extends SystemJobProcessor {
  private readonly logger = new Logger(YouTubeProcessor.name);
  private readonly youtube: GrpcServiceClient<YouTubeServiceClient>;

  constructor(
    @Inject(YOUTUBE_GRPC_CLIENT) grpc: ClientGrpc,
    @Inject(CRONJOB_TOKENS.ACTOR_ID) actorId: string,
    @Inject(TOKENS.DOMAIN_CONTEXT) ctx: DomainContext,
    correlations: CorrelationContext,
  ) {
    super(actorId, ctx, correlations);
    this.youtube = new GrpcServiceClient<YouTubeServiceClient>(
      grpc,
      YOU_TUBE_SERVICE_NAME,
    );
  }

  protected async dispatch(job: Job): Promise<unknown> {
    switch (job.name) {
      case YouTubeJobs.ACCOUNT_SYNC:
        return this.syncAccount();
      case YouTubeJobs.POSTS_SYNC:
        return this.syncPosts();
      default:
        return this.unknownJob(job);
    }
  }

  private async syncAccount(): Promise<SyncYouTubeAccountResponse> {
    const response = await firstValueFrom(
      this.youtube.service.syncYouTubeAccount(
        {},
        this.metadataFor([YouTubePermission.SYNC]),
      ),
    );
    this.logger.log(`YouTube accounts observed: ${response.observed}`);
    return response;
  }

  private async syncPosts(): Promise<SyncYouTubePostsResponse> {
    const response = await firstValueFrom(
      this.youtube.service.syncYouTubePosts(
        {},
        this.metadataFor([YouTubePermission.SYNC]),
      ),
    );
    this.logger.log(`YouTube videos observed: ${response.observed}`);
    return response;
  }
}
