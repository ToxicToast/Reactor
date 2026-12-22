import type { Nullable } from '@toxictoast/shared-types';
import type { NutrimentColumn } from './nutriment-column.type.js';

export type NutrimentColumns = Record<NutrimentColumn, Nullable<number>>;
