import type {
  CategoryId,
  ItemId,
  ShoppingEntryAnemic,
  ShoppingEntryData,
  ShoppingEntryId,
} from '@toxictoast/foodfolio-domain';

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
export interface ShoppingSuggestion {
  readonly item_id: ItemId;
  readonly title: string;
  readonly category_id: CategoryId;
  readonly stock: number;
  readonly min_sku: number;
  readonly max_sku: number;
  readonly needed: number;
}

export interface ShoppingList {
  readonly suggestions: ReadonlyArray<ShoppingSuggestion>;
  readonly entries: ReadonlyArray<ShoppingEntryAnemic>;
}
