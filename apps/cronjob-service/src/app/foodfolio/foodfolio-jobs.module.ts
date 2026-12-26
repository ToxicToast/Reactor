import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import {
  FOODFOLIO_GRPC_CLIENT,
  GRPC_CLIENT_ENV,
} from '@toxictoast/contracts-grpc';
import {
  FOODFOLIO_PACKAGE,
  FOODFOLIO_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule } from '@toxictoast/shared-nest';
import { FOODFOLIO_QUEUE } from './constants/index.js';
import { FoodfolioProcessor } from './foodfolio.processor.js';
import { FoodfolioSchedules } from './foodfolio.schedules.js';

@Module({
  imports: [
    BullModule.registerQueue({ name: FOODFOLIO_QUEUE }),
    BullBoardModule.forFeature({
      name: FOODFOLIO_QUEUE,
      adapter: BullMQAdapter,
    }),
    GrpcClientModule.register({
      name: FOODFOLIO_GRPC_CLIENT,
      package: FOODFOLIO_PACKAGE,
      protoPath: FOODFOLIO_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.FOODFOLIO,
    }),
  ],
  providers: [FoodfolioProcessor, FoodfolioSchedules],
})
export class FoodfolioJobsModule {}
