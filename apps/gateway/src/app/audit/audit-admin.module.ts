import { Module } from '@nestjs/common';
import { AUDIT_GRPC_CLIENT, GRPC_CLIENT_ENV } from '@toxictoast/contracts-grpc';
import { AUDIT_PACKAGE, AUDIT_PROTO_FILES } from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { AuditController } from './audit.controller.js';
import { AuditGateway } from './audit.gateway.js';

@Module({
  imports: [
    GrpcModule,
    GrpcClientModule.register({
      name: AUDIT_GRPC_CLIENT,
      package: AUDIT_PACKAGE,
      protoPath: AUDIT_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.AUDIT,
    }),
  ],
  controllers: [AuditController],
  providers: [provideClass(AuditGateway, [AUDIT_GRPC_CLIENT, RequestMetadata])],
  /** für die MCP-Tools */
  exports: [AuditGateway],
})
export class AuditAdminModule {}
