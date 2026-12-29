import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  TIKTOK_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  TIKTOK_PACKAGE,
  TIKTOK_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { AdminModule } from '../admin/admin.module.js';
import { oauthAdminConfigFromEnv } from '../admin/functions/index.js';
import { GATEWAY_TOKENS } from '../constants/index.js';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { TIKTOK_ADMIN_ENV } from './constants/index.js';
import {
  TikTokAccountsController,
  TikTokConnectController,
} from './controllers/index.js';
import { TikTokGateway } from './tiktok.gateway.js';

@Module({
  imports: [
    AdminModule,
    GrpcModule,
    GrpcClientModule.register({
      name: TIKTOK_GRPC_CLIENT,
      package: TIKTOK_PACKAGE,
      protoPath: TIKTOK_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.TIKTOK,
    }),
  ],
  controllers: [TikTokConnectController, TikTokAccountsController],
  providers: [
    {
      provide: GATEWAY_TOKENS.TIKTOK_ADMIN_CONFIG,
      useFactory: () => oauthAdminConfigFromEnv(TIKTOK_ADMIN_ENV.REDIRECT_URI),
    },
    provideClass(TikTokGateway, [TIKTOK_GRPC_CLIENT, RequestMetadata]),
  ],
  /** für die MCP-Tools */
  exports: [TikTokGateway],
})
export class TikTokAdminModule {}
