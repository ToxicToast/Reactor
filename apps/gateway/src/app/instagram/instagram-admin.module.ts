import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  INSTAGRAM_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  INSTAGRAM_PACKAGE,
  INSTAGRAM_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { AdminModule } from '../admin/admin.module.js';
import { oauthAdminConfigFromEnv } from '../admin/functions/index.js';
import { GATEWAY_TOKENS } from '../constants/index.js';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { INSTAGRAM_ADMIN_ENV } from './constants/index.js';
import {
  InstagramAccountsController,
  InstagramConnectController,
} from './controllers/index.js';
import { InstagramGateway } from './instagram.gateway.js';

@Module({
  imports: [
    AdminModule,
    GrpcModule,
    GrpcClientModule.register({
      name: INSTAGRAM_GRPC_CLIENT,
      package: INSTAGRAM_PACKAGE,
      protoPath: INSTAGRAM_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.INSTAGRAM,
    }),
  ],
  controllers: [InstagramConnectController, InstagramAccountsController],
  providers: [
    {
      provide: GATEWAY_TOKENS.INSTAGRAM_ADMIN_CONFIG,
      useFactory: () =>
        oauthAdminConfigFromEnv(INSTAGRAM_ADMIN_ENV.REDIRECT_URI),
    },
    provideClass(InstagramGateway, [INSTAGRAM_GRPC_CLIENT, RequestMetadata]),
  ],
  /** für die MCP-Tools */
  exports: [InstagramGateway],
})
export class InstagramAdminModule {}
