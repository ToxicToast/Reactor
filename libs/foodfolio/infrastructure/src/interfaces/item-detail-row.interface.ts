import type { AnemicRow } from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';

export interface ItemDetailRow extends AnemicRow {
  item_id: string;
  variant_id: string;
  location_id: string;
  item_title: string;
  variant_title: string;
  location_title: string;
  warehouse_id: Nullable<string>;
  price: Nullable<number>;
  art_no: Nullable<string>;
  returnable: boolean;
  purchased_at: Date;
  expires_at: Nullable<Date>;
  opened_at: Nullable<Date>;
  consumed_at: Nullable<Date>;
  discarded_at: Nullable<Date>;
  expiry_warned_at: Nullable<Date>;
  expired_warned_at: Nullable<Date>;
}
