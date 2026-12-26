import type { NUTRIMENT_SUFFIXES } from '../constants/index.js';

export type NutrimentSuffix =
  (typeof NUTRIMENT_SUFFIXES)[keyof typeof NUTRIMENT_SUFFIXES];
