import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  INSTAGRAM_GRPC_CLIENT,
  PUBLISHER_GRPC_CLIENT,
  TIKTOK_GRPC_CLIENT,
  YOUTUBE_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  INSTAGRAM_PACKAGE,
  INSTAGRAM_PROTO_FILES,
  PUBLISHER_PACKAGE,
  PUBLISHER_PROTO_FILES,
  TIKTOK_PACKAGE,
  TIKTOK_PROTO_FILES,
  YOUTUBE_PACKAGE,
  YOUTUBE_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule } from '@toxictoast/shared-nest';
import { PUBLISHING_QUEUE } from './constants/index.js';
import { PublishingProcessor } from './publishing.processor.js';
import { PublishingSchedules } from './publishing.schedules.js';

@Module({
  imports: [
    BullModule.registerQueue({ name: PUBLISHING_QUEUE }),
    BullBoardModule.forFeature({
      name: PUBLISHING_QUEUE,
      adapter: BullMQAdapter,
    }),
    GrpcClientModule.register({
      name: PUBLISHER_GRPC_CLIENT,
      package: PUBLISHER_PACKAGE,
      protoPath: PUBLISHER_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.PUBLISHER,
    }),
    GrpcClientModule.register({
      name: YOUTUBE_GRPC_CLIENT,
      package: YOUTUBE_PACKAGE,
      protoPath: YOUTUBE_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.YOUTUBE,
    }),
    GrpcClientModule.register({
      name: INSTAGRAM_GRPC_CLIENT,
      package: INSTAGRAM_PACKAGE,
      protoPath: INSTAGRAM_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.INSTAGRAM,
    }),
    GrpcClientModule.register({
      name: TIKTOK_GRPC_CLIENT,
      package: TIKTOK_PACKAGE,
      protoPath: TIKTOK_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.TIKTOK,
    }),
  ],
  providers: [PublishingProcessor, PublishingSchedules],
})
export class PublishingJobsModule {}
