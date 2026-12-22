import type { AnemicRow } from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';
import type { NutrimentColumns } from '../types/index.js';

export interface OpenFoodFactsProductRow extends AnemicRow, NutrimentColumns {
  ean: string;
  name: Nullable<string>;
  brand: Nullable<string>;
  quantity: Nullable<string>;
  amount: Nullable<number>;
  unit: Nullable<string>;
  serving_size: Nullable<string>;
  image_url: Nullable<string>;
  nutriscore_grade: Nullable<string>;
  nova_group: Nullable<number>;
  categories: Array<string>;
  allergens: Array<string>;
  raw: Record<string, unknown>;
  fetched_at: Date;
}
