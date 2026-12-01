import { Processor } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import {
  INSTAGRAM_GRPC_CLIENT,
  INSTAGRAM_SERVICE_NAME,
  InstagramPermission,
  type InstagramServiceClient,
  type SyncInstagramAccountResponse,
  type SyncInstagramPostsResponse,
} from '@toxictoast/contracts-grpc';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { GrpcServiceClient, TOKENS } from '@toxictoast/shared-nest';
import { CorrelationContext } from '@toxictoast/shared-system';
import type { Job } from 'bullmq';
import { firstValueFrom } from 'rxjs';
import { SystemJobProcessor } from '../common/processors/index.js';
import { CRONJOB_TOKENS } from '../constants/index.js';
import { INSTAGRAM_QUEUE, InstagramJobs } from './constants/index.js';

@Processor(INSTAGRAM_QUEUE)
export class InstagramProcessor extends SystemJobProcessor {
  private readonly logger = new Logger(InstagramProcessor.name);
  private readonly instagram: GrpcServiceClient<InstagramServiceClient>;

  constructor(
    @Inject(INSTAGRAM_GRPC_CLIENT) grpc: ClientGrpc,
    @Inject(CRONJOB_TOKENS.ACTOR_ID) actorId: string,
    @Inject(TOKENS.DOMAIN_CONTEXT) ctx: DomainContext,
    correlations: CorrelationContext,
  ) {
    super(actorId, ctx, correlations);
    this.instagram = new GrpcServiceClient<InstagramServiceClient>(
      grpc,
      INSTAGRAM_SERVICE_NAME,
    );
  }

  protected async dispatch(job: Job): Promise<unknown> {
    switch (job.name) {
      case InstagramJobs.ACCOUNT_SYNC:
        return this.syncAccount();
      case InstagramJobs.POSTS_SYNC:
        return this.syncPosts();
      default:
        return this.unknownJob(job);
    }
  }

  private async syncAccount(): Promise<SyncInstagramAccountResponse> {
    const response = await firstValueFrom(
      this.instagram.service.syncInstagramAccount(
        {},
        this.metadataFor([InstagramPermission.SYNC]),
      ),
    );
    this.logger.log(`Instagram accounts observed: ${response.observed}`);
    return response;
  }

  private async syncPosts(): Promise<SyncInstagramPostsResponse> {
    const response = await firstValueFrom(
      this.instagram.service.syncInstagramPosts(
        {},
        this.metadataFor([InstagramPermission.SYNC]),
      ),
    );
    this.logger.log(`Instagram posts observed: ${response.observed}`);
    return response;
  }
}
