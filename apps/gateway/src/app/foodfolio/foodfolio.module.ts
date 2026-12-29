import { Module } from '@nestjs/common';
import {
  FOODFOLIO_GRPC_CLIENT,
  GRPC_CLIENT_ENV,
} from '@toxictoast/contracts-grpc';
import {
  FOODFOLIO_PACKAGE,
  FOODFOLIO_PROTO_FILES,
} from '@toxictoast/contracts-proto';
import { GrpcClientModule, provideClass } from '@toxictoast/shared-nest';
import { GrpcModule } from '../grpc/grpc.module.js';
import { RequestMetadata } from '../grpc/services/index.js';
import { FoodfolioCategoryController } from './categories/controllers/index.js';
import { FoodfolioCategoryGateway } from './categories/foodfolio-category.gateway.js';
import { CompanyController } from './companies/controllers/index.js';
import { CompanyGateway } from './companies/company.gateway.js';
import { ItemController } from './items/controllers/index.js';
import { ItemGateway } from './items/item.gateway.js';
import { LocationController } from './locations/controllers/index.js';
import { LocationGateway } from './locations/location.gateway.js';
import { PackagingController } from './packagings/controllers/index.js';
import { PackagingGateway } from './packagings/packaging.gateway.js';
import { ShoppingController } from './shopping/controllers/index.js';
import { ShoppingGateway } from './shopping/shopping.gateway.js';
import { ItemDetailController } from './stock/controllers/index.js';
import { ItemDetailGateway } from './stock/item-detail.gateway.js';
import { WarehouseController } from './warehouses/controllers/index.js';
import { WarehouseGateway } from './warehouses/warehouse.gateway.js';

@Module({
  imports: [
    GrpcModule,
    GrpcClientModule.register({
      name: FOODFOLIO_GRPC_CLIENT,
      package: FOODFOLIO_PACKAGE,
      protoPath: FOODFOLIO_PROTO_FILES,
      urlEnv: GRPC_CLIENT_ENV.FOODFOLIO,
    }),
  ],
  controllers: [
    WarehouseController,
    CompanyController,
    PackagingController,
    FoodfolioCategoryController,
    LocationController,
    ItemController,
    ItemDetailController,
    ShoppingController,
  ],
  providers: [
    provideClass(WarehouseGateway, [FOODFOLIO_GRPC_CLIENT, RequestMetadata]),
    provideClass(CompanyGateway, [FOODFOLIO_GRPC_CLIENT, RequestMetadata]),
    provideClass(PackagingGateway, [FOODFOLIO_GRPC_CLIENT, RequestMetadata]),
    provideClass(FoodfolioCategoryGateway, [
      FOODFOLIO_GRPC_CLIENT,
      RequestMetadata,
    ]),
    provideClass(LocationGateway, [FOODFOLIO_GRPC_CLIENT, RequestMetadata]),
    provideClass(ItemGateway, [FOODFOLIO_GRPC_CLIENT, RequestMetadata]),
    provideClass(ItemDetailGateway, [FOODFOLIO_GRPC_CLIENT, RequestMetadata]),
    provideClass(ShoppingGateway, [FOODFOLIO_GRPC_CLIENT, RequestMetadata]),
  ],
  /** für die MCP-Tools */
  exports: [
    WarehouseGateway,
    CompanyGateway,
    PackagingGateway,
    FoodfolioCategoryGateway,
    LocationGateway,
    ItemGateway,
    ItemDetailGateway,
    ShoppingGateway,
  ],
})
export class FoodfolioModule {}
