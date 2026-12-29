import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  TWITCH_BOT_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  TWITCH_BOT_PACKAGE,
  TWITCH_BOT_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { AdminModule } from '../admin/admin.module.js';
import { oauthAdminConfigFromEnv } from '../admin/functions/index.js';
import { GATEWAY_TOKENS } from '../constants/index.js';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { TWITCH_ADMIN_ENV } from './constants/index.js';
import {
  TwitchChannelsController,
  TwitchConnectController,
  TwitchFriendsController,
} from './controllers/index.js';
import { TwitchGateway } from './twitch.gateway.js';

@Module({
  imports: [
    AdminModule,
    GrpcModule,
    GrpcClientModule.register({
      name: TWITCH_BOT_GRPC_CLIENT,
      package: TWITCH_BOT_PACKAGE,
      protoPath: TWITCH_BOT_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.TWITCH_BOT,
    }),
  ],
  controllers: [
    TwitchConnectController,
    TwitchChannelsController,
    TwitchFriendsController,
  ],
  providers: [
    {
      provide: GATEWAY_TOKENS.TWITCH_ADMIN_CONFIG,
      useFactory: () => oauthAdminConfigFromEnv(TWITCH_ADMIN_ENV.REDIRECT_URI),
    },
    provideClass(TwitchGateway, [TWITCH_BOT_GRPC_CLIENT, RequestMetadata]),
  ],
  /** für die MCP-Tools */
  exports: [TwitchGateway],
})
export class TwitchAdminModule {}
