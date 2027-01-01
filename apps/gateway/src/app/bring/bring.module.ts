import { Module } from '@nestjs/common';
import { BRING_GRPC_CLIENT, GRPC_CLIENT_ENV } from '@toxictoast/contracts-grpc';
import { BRING_PACKAGE, BRING_PROTO_FILES } from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { BringGateway } from './bring.gateway.js';
import { BringController } from './controllers/index.js';

@Module({
  imports: [
    GrpcModule,
    GrpcClientModule.register({
      name: BRING_GRPC_CLIENT,
      package: BRING_PACKAGE,
      protoPath: BRING_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.BRING,
    }),
  ],
  controllers: [BringController],
  providers: [provideClass(BringGateway, [BRING_GRPC_CLIENT, RequestMetadata])],
  /** für die MCP-Tools */
  exports: [BringGateway],
})
export class BringModule {}
