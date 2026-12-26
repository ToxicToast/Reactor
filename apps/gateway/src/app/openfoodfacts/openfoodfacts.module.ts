import { Module } from '@nestjs/common';
import {
  GRPC_CLIENT_ENV,
  OPENFOODFACTS_GRPC_CLIENT,
} from '@toxictoast/contracts-grpc';
import {
  OPENFOODFACTS_PACKAGE,
  OPENFOODFACTS_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { OpenFoodFactsProductController } from './controllers/index.js';
import { OpenFoodFactsGateway } from './openfoodfacts.gateway.js';

@Module({
  imports: [
    GrpcModule,
    GrpcClientModule.register({
      name: OPENFOODFACTS_GRPC_CLIENT,
      package: OPENFOODFACTS_PACKAGE,
      protoPath: OPENFOODFACTS_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.OPENFOODFACTS,
    }),
  ],
  controllers: [OpenFoodFactsProductController],
  providers: [
    provideClass(OpenFoodFactsGateway, [
      OPENFOODFACTS_GRPC_CLIENT,
      RequestMetadata,
    ]),
  ],
  /** für die MCP-Tools */
  exports: [OpenFoodFactsGateway],
})
export class OpenFoodFactsModule {}
