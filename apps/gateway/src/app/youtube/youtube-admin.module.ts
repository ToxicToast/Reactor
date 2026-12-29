import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  YOUTUBE_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  YOUTUBE_PACKAGE,
  YOUTUBE_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { AdminModule } from '../admin/admin.module.js';
import { oauthAdminConfigFromEnv } from '../admin/functions/index.js';
import { GATEWAY_TOKENS } from '../constants/index.js';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { YOUTUBE_ADMIN_ENV } from './constants/index.js';
import {
  YouTubeChannelsController,
  YouTubeConnectController,
} from './controllers/index.js';
import { YouTubeGateway } from './youtube.gateway.js';

@Module({
  imports: [
    AdminModule,
    GrpcModule,
    GrpcClientModule.register({
      name: YOUTUBE_GRPC_CLIENT,
      package: YOUTUBE_PACKAGE,
      protoPath: YOUTUBE_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.YOUTUBE,
    }),
  ],
  controllers: [YouTubeConnectController, YouTubeChannelsController],
  providers: [
    {
      provide: GATEWAY_TOKENS.YOUTUBE_ADMIN_CONFIG,
      useFactory: () => oauthAdminConfigFromEnv(YOUTUBE_ADMIN_ENV.REDIRECT_URI),
    },
    provideClass(YouTubeGateway, [YOUTUBE_GRPC_CLIENT, RequestMetadata]),
  ],
  /** für die MCP-Tools */
  exports: [YouTubeGateway],
})
export class YouTubeAdminModule {}
