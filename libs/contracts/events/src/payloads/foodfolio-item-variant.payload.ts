import type { Nullable } from '@toxictoast/shared-types';

export interface FoodfolioItemVariantPayloadV1 {
  readonly id: string;
  readonly company_id: Nullable<string>;
  readonly packaging_id: Nullable<string>;
  readonly title: string;
  readonly amount: number;
  readonly unit: 'piece' | 'g' | 'kg' | 'ml' | 'l';
  readonly eans: ReadonlyArray<string>;
  readonly created_at: string;
  readonly updated_at: Nullable<string>;
  readonly deleted_at: Nullable<string>;
}
