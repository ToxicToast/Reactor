import type {
  GetOpenFoodFactsProductResponse,
  RefreshOpenFoodFactsProductResponse,
} from '@toxictoast/contracts-grpc';
import { productWithoutRaw } from './product-without-raw.function.js';

export const productResponseWithoutRaw = ({
  product,
}: GetOpenFoodFactsProductResponse | RefreshOpenFoodFactsProductResponse) => {
  return { product: productWithoutRaw(product) };
};
