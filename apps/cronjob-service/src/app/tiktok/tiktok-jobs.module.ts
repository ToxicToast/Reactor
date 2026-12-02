import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  TIKTOK_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  TIKTOK_PACKAGE,
  TIKTOK_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule } from '@toxictoast/shared-nest';
import { TIKTOK_QUEUE } from './constants/index.js';
import { TikTokProcessor } from './tiktok.processor.js';
import { TikTokSchedules } from './tiktok.schedules.js';

@Module({
  imports: [
    BullModule.registerQueue({ name: TIKTOK_QUEUE }),
    BullBoardModule.forFeature({
      name: TIKTOK_QUEUE,
      adapter: BullMQAdapter,
    }),
    GrpcClientModule.register({
      name: TIKTOK_GRPC_CLIENT,
      package: TIKTOK_PACKAGE,
      protoPath: TIKTOK_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.TIKTOK,
    }),
  ],
  providers: [TikTokProcessor, TikTokSchedules],
})
export class TikTokJobsModule {}
