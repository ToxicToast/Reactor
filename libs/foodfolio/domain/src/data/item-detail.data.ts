import type { ItemDetailAnemic } from '../anemics/index.js';

export type ItemDetailData = Pick<
  ItemDetailAnemic,
  | 'item_id'
  | 'variant_id'
  | 'location_id'
  | 'warehouse_id'
  | 'price'
  | 'art_no'
  | 'returnable'
  | 'purchased_at'
  | 'expires_at'
>;
