import type { OpenFoodFactsProductNutriments } from '@toxictoast/contracts-grpc';
import type { OpenFoodFactsNutriments } from '@toxictoast/openfoodfacts-domain';

export const openfoodfactsNutrimentsToProto = (
  nutriments: OpenFoodFactsNutriments,
): OpenFoodFactsProductNutriments => {
  return {
    energy_kcal: nutriments.energy_kcal ?? undefined,
    fat: nutriments.fat ?? undefined,
    saturated_fat: nutriments.saturated_fat ?? undefined,
    carbohydrates: nutriments.carbohydrates ?? undefined,
    sugars: nutriments.sugars ?? undefined,
    fiber: nutriments.fiber ?? undefined,
    proteins: nutriments.proteins ?? undefined,
    salt: nutriments.salt ?? undefined,
  };
};
