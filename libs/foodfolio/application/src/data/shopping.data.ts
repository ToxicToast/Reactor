import type {
  ItemId,
  ShoppingEntryAnemic,
  ShoppingEntryData,
  ShoppingEntryId,
} from '@toxictoast/foodfolio-domain';
import type { ItemStockLevel } from './item-detail.data.js';

export interface UpdateShoppingEntryInput extends ShoppingEntryData {
  readonly id: ShoppingEntryId;
}

export interface ShoppingEntryIdInput {
  readonly id: ShoppingEntryId;
}

export interface CompleteShoppingEntriesInput {
  readonly item_id: ItemId;
}

/** ein berechneter Vorschlag: das Item liegt unter dem Mindestbestand */
export interface ShoppingSuggestion extends ItemStockLevel {
  readonly needed: number;
}

export interface ShoppingList {
  readonly suggestions: ReadonlyArray<ShoppingSuggestion>;
  readonly entries: ReadonlyArray<ShoppingEntryAnemic>;
}
