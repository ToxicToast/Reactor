import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  PUBLISHER_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  PUBLISHER_PACKAGE,
  PUBLISHER_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { ClipsController } from './controllers/index.js';
import { PublishingGateway } from './publishing.gateway.js';

@Module({
  imports: [
    GrpcModule,
    GrpcClientModule.register({
      name: PUBLISHER_GRPC_CLIENT,
      package: PUBLISHER_PACKAGE,
      protoPath: PUBLISHER_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.PUBLISHER,
    }),
  ],
  controllers: [ClipsController],
  providers: [
    provideClass(PublishingGateway, [PUBLISHER_GRPC_CLIENT, RequestMetadata]),
  ],
  /** für die MCP-Tools */
  exports: [PublishingGateway],
})
export class PublishingAdminModule {}
