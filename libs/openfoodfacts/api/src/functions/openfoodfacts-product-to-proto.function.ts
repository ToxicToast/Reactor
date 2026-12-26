import type { OpenFoodFactsProduct } from '@toxictoast/contracts-grpc';
import type { OpenFoodFactsProductAnemic } from '@toxictoast/openfoodfacts-domain';
import { toIso } from '@toxictoast/shared-grpc';
import { openfoodfactsNutrimentsToProto } from './openfoodfacts-nutriments-to-proto.function.js';

export const openfoodfactsProductToProto = (
  product: OpenFoodFactsProductAnemic,
): OpenFoodFactsProduct => {
  return {
    id: product.id,
    ean: product.ean,
    name: product.name ?? undefined,
    brand: product.brand ?? undefined,
    quantity: product.quantity ?? undefined,
    amount: product.amount ?? undefined,
    unit: product.unit ?? undefined,
    serving_size: product.serving_size ?? undefined,
    image_url: product.image_url ?? undefined,
    nutriscore_grade: product.nutriscore_grade ?? undefined,
    nova_group: product.nova_group ?? undefined,
    nutriments_100g: openfoodfactsNutrimentsToProto(product.nutriments_100g),
    nutriments_serving: openfoodfactsNutrimentsToProto(
      product.nutriments_serving,
    ),
    categories: [...product.categories],
    allergens: [...product.allergens],
    raw: JSON.stringify(product.raw),
    fetched_at: product.fetched_at.toISOString(),
    created_at: product.created_at.toISOString(),
    updated_at: toIso(product.updated_at),
  };
};
