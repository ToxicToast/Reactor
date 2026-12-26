import type {
  GetOpenFoodFactsProductResponse,
  RefreshOpenFoodFactsProductResponse,
} from '@toxictoast/contracts-grpc';
import type { OpenFoodFactsProductResponseView } from '../interfaces/index.js';
import { openfoodfactsProductView } from './openfoodfacts-product-view.function.js';

export const openfoodfactsProductResponseView = (
  response:
    GetOpenFoodFactsProductResponse | RefreshOpenFoodFactsProductResponse,
): OpenFoodFactsProductResponseView => {
  return {
    product: response.product && openfoodfactsProductView(response.product),
  };
};
