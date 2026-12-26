import type { OpenFoodFactsNutriments } from '@toxictoast/openfoodfacts-domain';
import { NUTRIMENT_SUFFIXES } from '../constants/index.js';
import type { NutrimentColumns } from '../types/index.js';
import { nutrimentColumnOf } from './nutriment-column-of.function.js';
import { nutrimentKeys } from './nutriment-keys.function.js';

export const nutrimentColumnsOf = (
  per100g: OpenFoodFactsNutriments,
  perServing: OpenFoodFactsNutriments,
): NutrimentColumns => {
  const columns = {} as NutrimentColumns;
  for (const key of nutrimentKeys()) {
    columns[nutrimentColumnOf(key, NUTRIMENT_SUFFIXES.PER_100G)] = per100g[key];
    columns[nutrimentColumnOf(key, NUTRIMENT_SUFFIXES.PER_SERVING)] =
      perServing[key];
  }
  return columns;
};
