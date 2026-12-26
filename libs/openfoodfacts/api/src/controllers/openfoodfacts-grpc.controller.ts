import { Controller } from '@nestjs/common';
import {
  OpenFoodFactsPermission,
  OpenFoodFactsServiceControllerMethods,
  type GetOpenFoodFactsProductRequest,
  type GetOpenFoodFactsProductResponse,
  type OpenFoodFactsServiceController,
  type RefreshOpenFoodFactsProductRequest,
  type RefreshOpenFoodFactsProductResponse,
} from '@toxictoast/contracts-grpc';
import {
  GetOpenFoodFactsProductUseCase,
  RefreshOpenFoodFactsProductUseCase,
} from '@toxictoast/openfoodfacts-application';
import { requirePermission, unwrap } from '@toxictoast/shared-grpc';
import { ActorProvider } from '@toxictoast/shared-kernel';
import { openfoodfactsProductToProto } from '../functions/index.js';

@Controller()
@OpenFoodFactsServiceControllerMethods()
export class OpenFoodFactsGrpcController implements OpenFoodFactsServiceController {
  constructor(
    private readonly getOpenFoodFactsProductUseCase: GetOpenFoodFactsProductUseCase,
    private readonly refreshOpenFoodFactsProductUseCase: RefreshOpenFoodFactsProductUseCase,
    private readonly actors: ActorProvider,
  ) {}

  async getOpenFoodFactsProduct(
    request: GetOpenFoodFactsProductRequest,
  ): Promise<GetOpenFoodFactsProductResponse> {
    requirePermission(
      this.actors.current(),
      OpenFoodFactsPermission.PRODUCT_READ,
    );
    const product = unwrap(
      await this.getOpenFoodFactsProductUseCase.execute({ ean: request.ean }),
    );
    return { product: openfoodfactsProductToProto(product) };
  }

  async refreshOpenFoodFactsProduct(
    request: RefreshOpenFoodFactsProductRequest,
  ): Promise<RefreshOpenFoodFactsProductResponse> {
    requirePermission(
      this.actors.current(),
      OpenFoodFactsPermission.PRODUCT_WRITE,
    );
    const product = unwrap(
      await this.refreshOpenFoodFactsProductUseCase.execute({
        ean: request.ean,
      }),
    );
    return { product: openfoodfactsProductToProto(product) };
  }
}
