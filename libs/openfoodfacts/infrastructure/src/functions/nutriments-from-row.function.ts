import type { OpenFoodFactsNutriments } from '@toxictoast/openfoodfacts-domain';
import type { NutrimentColumns, NutrimentSuffix } from '../types/index.js';
import { nutrimentColumnOf } from './nutriment-column-of.function.js';
import { nutrimentsOf } from './nutriments-of.function.js';

export const nutrimentsFromRow = (
  row: NutrimentColumns,
  suffix: NutrimentSuffix,
): OpenFoodFactsNutriments => {
  return nutrimentsOf((key) => {
    return row[nutrimentColumnOf(key, suffix)];
  });
};
