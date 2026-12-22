import type { OpenFoodFactsNutriments } from '@toxictoast/openfoodfacts-domain';

/** unsere Namen und ihre Schlüssel in nutriments bei Open Food Facts */
export const OPENFOODFACTS_NUTRIMENTS = {
  energy_kcal: 'energy-kcal',
  fat: 'fat',
  saturated_fat: 'saturated-fat',
  carbohydrates: 'carbohydrates',
  sugars: 'sugars',
  fiber: 'fiber',
  proteins: 'proteins',
  salt: 'salt',
} as const satisfies Record<keyof OpenFoodFactsNutriments, string>;
