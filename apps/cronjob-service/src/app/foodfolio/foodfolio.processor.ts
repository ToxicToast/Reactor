import { Processor } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import {
  FOODFOLIO_GRPC_CLIENT,
  FoodfolioPermission,
  ITEM_DETAIL_SERVICE_NAME,
  type ItemDetailServiceClient,
} from '@toxictoast/contracts-grpc';
import type { DomainContext } from '@toxictoast/shared-kernel';
import { GrpcServiceClient, TOKENS } from '@toxictoast/shared-nest';
import { CorrelationContext } from '@toxictoast/shared-system';
import type { Job } from 'bullmq';
import { firstValueFrom } from 'rxjs';
import { SystemJobProcessor } from '../common/processors/index.js';
import { CRONJOB_TOKENS } from '../constants/index.js';
import { FOODFOLIO_QUEUE, FoodfolioJobs } from './constants/index.js';

@Processor(FOODFOLIO_QUEUE)
export class FoodfolioProcessor extends SystemJobProcessor {
  private readonly logger = new Logger(FoodfolioProcessor.name);
  private readonly stock: GrpcServiceClient<ItemDetailServiceClient>;

  constructor(
    @Inject(FOODFOLIO_GRPC_CLIENT) grpc: ClientGrpc,
    @Inject(CRONJOB_TOKENS.ACTOR_ID) actorId: string,
    @Inject(TOKENS.DOMAIN_CONTEXT) ctx: DomainContext,
    correlations: CorrelationContext,
  ) {
    super(actorId, ctx, correlations);
    this.stock = new GrpcServiceClient<ItemDetailServiceClient>(
      grpc,
      ITEM_DETAIL_SERVICE_NAME,
    );
  }

  protected async dispatch(job: Job): Promise<unknown> {
    switch (job.name) {
      case FoodfolioJobs.EXPIRY_WARNING:
        return this.warnExpiring();
      default:
        return this.unknownJob(job);
    }
  }

  private async warnExpiring(): Promise<{ expiring: number; expired: number }> {
    const response = await firstValueFrom(
      this.stock.service.warnExpiringItemDetails(
        {},
        this.metadataFor([FoodfolioPermission.STOCK_WRITE]),
      ),
    );
    this.logger.log(
      `Expiry warnings: ${response.expiring} expiring, ${response.expired} expired`,
    );
    return { expiring: response.expiring, expired: response.expired };
  }
}
