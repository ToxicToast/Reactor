import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  YOUTUBE_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  YOUTUBE_PACKAGE,
  YOUTUBE_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule } from '@toxictoast/shared-nest';
import { YOUTUBE_QUEUE } from './constants/index.js';
import { YouTubeProcessor } from './youtube.processor.js';
import { YouTubeSchedules } from './youtube.schedules.js';

@Module({
  imports: [
    BullModule.registerQueue({ name: YOUTUBE_QUEUE }),
    BullBoardModule.forFeature({
      name: YOUTUBE_QUEUE,
      adapter: BullMQAdapter,
    }),
    GrpcClientModule.register({
      name: YOUTUBE_GRPC_CLIENT,
      package: YOUTUBE_PACKAGE,
      protoPath: YOUTUBE_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.YOUTUBE,
    }),
  ],
  providers: [YouTubeProcessor, YouTubeSchedules],
})
export class YouTubeJobsModule {}
