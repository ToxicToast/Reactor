import type { Anemic } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { ItemId, ShoppingEntryId } from '../types/index.js';

/** ein Eintrag auf der Einkaufsliste: Freitext oder ein Item, nie beides */
export interface ShoppingEntryAnemic extends Anemic<ShoppingEntryId> {
  readonly title: Nullable<string>;
  readonly item_id: Nullable<ItemId>;
  readonly quantity: number;
  readonly done_at: Nullable<Date>;
}
