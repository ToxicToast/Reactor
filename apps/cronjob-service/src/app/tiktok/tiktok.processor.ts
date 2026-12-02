import { Processor } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import {
  TIK_TOK_SERVICE_NAME,
  TIKTOK_GRPC_CLIENT,
  TikTokPermission,
  type SyncTikTokAccountResponse,
  type SyncTikTokPostsResponse,
  type TikTokServiceClient,
} from '@toxictoast/contracts-grpc';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { GrpcServiceClient, TOKENS } from '@toxictoast/shared-nest';
import { CorrelationContext } from '@toxictoast/shared-system';
import type { Job } from 'bullmq';
import { firstValueFrom } from 'rxjs';
import { SystemJobProcessor } from '../common/processors/index.js';
import { CRONJOB_TOKENS } from '../constants/index.js';
import { TIKTOK_QUEUE, TikTokJobs } from './constants/index.js';

@Processor(TIKTOK_QUEUE)
export class TikTokProcessor extends SystemJobProcessor {
  private readonly logger = new Logger(TikTokProcessor.name);
  private readonly tiktok: GrpcServiceClient<TikTokServiceClient>;

  constructor(
    @Inject(TIKTOK_GRPC_CLIENT) grpc: ClientGrpc,
    @Inject(CRONJOB_TOKENS.ACTOR_ID) actorId: string,
    @Inject(TOKENS.DOMAIN_CONTEXT) ctx: DomainContext,
    correlations: CorrelationContext,
  ) {
    super(actorId, ctx, correlations);
    this.tiktok = new GrpcServiceClient<TikTokServiceClient>(
      grpc,
      TIK_TOK_SERVICE_NAME,
    );
  }

  protected async dispatch(job: Job): Promise<unknown> {
    switch (job.name) {
      case TikTokJobs.ACCOUNT_SYNC:
        return this.syncAccount();
      case TikTokJobs.POSTS_SYNC:
        return this.syncPosts();
      default:
        return this.unknownJob(job);
    }
  }

  private async syncAccount(): Promise<SyncTikTokAccountResponse> {
    const response = await firstValueFrom(
      this.tiktok.service.syncTikTokAccount(
        {},
        this.metadataFor([TikTokPermission.SYNC]),
      ),
    );
    this.logger.log(`TikTok accounts observed: ${response.observed}`);
    return response;
  }

  private async syncPosts(): Promise<SyncTikTokPostsResponse> {
    const response = await firstValueFrom(
      this.tiktok.service.syncTikTokPosts(
        {},
        this.metadataFor([TikTokPermission.SYNC]),
      ),
    );
    this.logger.log(`TikTok videos observed: ${response.observed}`);
    return response;
  }
}
