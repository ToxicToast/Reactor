import type { Optional } from '@toxictoast/shared-types';
import type { ItemDetailAnemic } from '../anemics/index.js';

export type ItemDetailTitles = Pick<
  ItemDetailAnemic,
  'item_title' | 'variant_title' | 'location_title'
>;

export interface ItemDetailData
  extends
    ItemDetailTitles,
    Pick<
      ItemDetailAnemic,
      | 'item_id'
      | 'variant_id'
      | 'location_id'
      | 'warehouse_id'
      | 'price'
      | 'art_no'
      | 'returnable'
      | 'expires_at'
    > {
  /** fehlt es, gilt der Zeitpunkt der Erfassung */
  readonly purchased_at: Optional<Date>;
}
