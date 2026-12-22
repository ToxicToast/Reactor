import { OPENFOODFACTS_NUTRIMENTS } from '../constants/index.js';
import type { NutrimentKey } from '../types/index.js';

export const nutrimentKeys = (): Array<NutrimentKey> => {
  return Object.keys(OPENFOODFACTS_NUTRIMENTS) as Array<NutrimentKey>;
};
