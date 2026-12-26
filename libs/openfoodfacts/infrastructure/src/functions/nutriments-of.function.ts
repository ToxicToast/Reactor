import type { OpenFoodFactsNutriments } from '@toxictoast/openfoodfacts-domain';
import type { Nullable } from '@toxictoast/shared-types';
import type { NutrimentKey } from '../types/index.js';
import { nutrimentKeys } from './nutriment-keys.function.js';

/** baut die Nährwerte aus einer Quelle, je Schlüssel ein Wert */
export const nutrimentsOf = (
  valueOf: (key: NutrimentKey) => Nullable<number>,
): OpenFoodFactsNutriments => {
  const nutriments = {} as Record<NutrimentKey, Nullable<number>>;
  for (const key of nutrimentKeys()) {
    nutriments[key] = valueOf(key);
  }
  return nutriments;
};
