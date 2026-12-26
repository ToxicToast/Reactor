import type { Nullable } from '@toxictoast/shared-types';

export interface FoodfolioShoppingEntryPayloadV1 {
  readonly id: string;
  readonly title: Nullable<string>;
  readonly item_id: Nullable<string>;
  readonly quantity: number;
  readonly done_at: Nullable<string>;
  readonly created_at: string;
  readonly updated_at: Nullable<string>;
  readonly deleted_at: Nullable<string>;
}
