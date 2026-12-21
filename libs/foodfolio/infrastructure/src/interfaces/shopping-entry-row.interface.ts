import type { AnemicRow } from '@toxictoast/shared-persistence';
import type { Nullable } from '@toxictoast/shared-types';

export interface ShoppingEntryRow extends AnemicRow {
  title: Nullable<string>;
  item_id: Nullable<string>;
  quantity: number;
  done_at: Nullable<Date>;
}
