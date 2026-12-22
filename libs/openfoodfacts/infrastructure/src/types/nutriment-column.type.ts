import type { NutrimentKey } from './nutriment-key.type.js';
import type { NutrimentSuffix } from './nutriment-suffix.type.js';

/** z. B. energy_kcal_100g oder salt_serving */
export type NutrimentColumn = `${NutrimentKey}${NutrimentSuffix}`;
