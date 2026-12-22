import type { OpenFoodFactsNutriments } from '@toxictoast/openfoodfacts-domain';
import { finiteNumberOf } from '@toxictoast/shared-kernel';
import { OPENFOODFACTS_NUTRIMENTS } from '../constants/index.js';
import type { NutrimentSuffix } from '../types/index.js';
import { nutrimentsOf } from './nutriments-of.function.js';

export const nutrimentsFromApi = (
  nutriments: Readonly<Record<string, unknown>>,
  suffix: NutrimentSuffix,
): OpenFoodFactsNutriments => {
  return nutrimentsOf((key) => {
    return finiteNumberOf(
      nutriments[`${OPENFOODFACTS_NUTRIMENTS[key]}${suffix}`],
    );
  });
};
