import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  WEBHOOK_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  WEBHOOK_PACKAGE,
  WEBHOOK_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { WebhooksController } from './controllers/index.js';
import { WebhooksGateway } from './webhooks.gateway.js';

@Module({
  imports: [
    GrpcModule,
    GrpcClientModule.register({
      name: WEBHOOK_GRPC_CLIENT,
      package: WEBHOOK_PACKAGE,
      protoPath: WEBHOOK_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.WEBHOOK,
    }),
  ],
  controllers: [WebhooksController],
  providers: [
    provideClass(WebhooksGateway, [WEBHOOK_GRPC_CLIENT, RequestMetadata]),
  ],
  /** für die MCP-Tools */
  exports: [WebhooksGateway],
})
export class WebhooksAdminModule {}
