import type { OpenFoodFactsProductDetails } from '@toxictoast/openfoodfacts-domain';
import {
  finiteNumberOf,
  stringListOf,
  trimmedTextOf,
} from '@toxictoast/shared-kernel';
import { NUTRIMENT_SUFFIXES, OPENFOODFACTS_API } from '../constants/index.js';
import type { OpenFoodFactsApiProduct } from '../data/index.js';
import { nutrimentsFromApi } from './nutriments-from-api.function.js';

/** die festen Felder aus dem Produkt; das ganze Produkt bleibt als raw erhalten */
export const productDetailsFromApi = (
  product: OpenFoodFactsApiProduct,
): OpenFoodFactsProductDetails => {
  const nutriments = product.nutriments ?? {};
  return {
    name:
      trimmedTextOf(product.product_name_de) ??
      trimmedTextOf(product.product_name),
    brand: trimmedTextOf(
      trimmedTextOf(product.brands)?.split(
        OPENFOODFACTS_API.BRAND_SEPARATOR,
      )[0],
    ),
    quantity: trimmedTextOf(product.quantity),
    amount: finiteNumberOf(product.product_quantity),
    unit: trimmedTextOf(product.product_quantity_unit),
    serving_size: trimmedTextOf(product.serving_size),
    image_url:
      trimmedTextOf(product.image_front_url) ??
      trimmedTextOf(product.image_url),
    nutriscore_grade: trimmedTextOf(product.nutriscore_grade),
    nova_group: finiteNumberOf(product.nova_group),
    nutriments_100g: nutrimentsFromApi(nutriments, NUTRIMENT_SUFFIXES.PER_100G),
    nutriments_serving: nutrimentsFromApi(
      nutriments,
      NUTRIMENT_SUFFIXES.PER_SERVING,
    ),
    categories: stringListOf(product.categories_tags),
    allergens: stringListOf(product.allergens_tags),
    raw: product,
  };
};
