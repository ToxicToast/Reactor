import type {
  NutrimentColumn,
  NutrimentKey,
  NutrimentSuffix,
} from '../types/index.js';

export const nutrimentColumnOf = (
  key: NutrimentKey,
  suffix: NutrimentSuffix,
): NutrimentColumn => {
  return `${key}${suffix}`;
};
