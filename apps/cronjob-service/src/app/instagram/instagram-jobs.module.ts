import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  INSTAGRAM_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  INSTAGRAM_PACKAGE,
  INSTAGRAM_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule } from '@toxictoast/shared-nest';
import { INSTAGRAM_QUEUE } from './constants/index.js';
import { InstagramProcessor } from './instagram.processor.js';
import { InstagramSchedules } from './instagram.schedules.js';

@Module({
  imports: [
    BullModule.registerQueue({ name: INSTAGRAM_QUEUE }),
    BullBoardModule.forFeature({
      name: INSTAGRAM_QUEUE,
      adapter: BullMQAdapter,
    }),
    GrpcClientModule.register({
      name: INSTAGRAM_GRPC_CLIENT,
      package: INSTAGRAM_PACKAGE,
      protoPath: INSTAGRAM_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.INSTAGRAM,
    }),
  ],
  providers: [InstagramProcessor, InstagramSchedules],
})
export class InstagramJobsModule {}
