import type { Nullable } from '@toxictoast/shared-types';

export interface FoodfolioItemDetailPayloadV1 {
  readonly id: string;
  readonly item_id: string;
  readonly variant_id: string;
  readonly location_id: string;
  readonly item_title: string;
  readonly variant_title: string;
  readonly location_title: string;
  readonly warehouse_id: Nullable<string>;
  readonly price: Nullable<number>;
  readonly art_no: Nullable<string>;
  readonly returnable: boolean;
  readonly purchased_at: string;
  readonly expires_at: Nullable<string>;
  readonly opened_at: Nullable<string>;
  readonly consumed_at: Nullable<string>;
  readonly discarded_at: Nullable<string>;
  readonly expiry_warned_at: Nullable<string>;
  readonly expired_warned_at: Nullable<string>;
  readonly status: 'in_stock' | 'opened' | 'consumed' | 'discarded';
  readonly created_at: string;
  readonly updated_at: Nullable<string>;
  readonly deleted_at: Nullable<string>;
}
