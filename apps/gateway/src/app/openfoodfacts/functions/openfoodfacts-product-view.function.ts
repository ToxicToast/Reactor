import type { OpenFoodFactsProduct } from '@toxictoast/contracts-grpc';
import { parseJson } from '../../common/functions/index.js';
import type { OpenFoodFactsProductView } from '../interfaces/index.js';

export const openfoodfactsProductView = (
  product: OpenFoodFactsProduct,
): OpenFoodFactsProductView => {
  return { ...product, raw: parseJson(product.raw) };
};
