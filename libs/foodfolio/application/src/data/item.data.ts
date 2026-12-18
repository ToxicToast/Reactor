import type {
  CategoryId,
  ItemId,
  ItemStockLimits,
  ItemVariantData,
  ItemVariantId,
} from '@toxictoast/foodfolio-domain';

export interface ChangeItemCategoryInput {
  readonly id: ItemId;
  readonly category_id: CategoryId;
}

export interface SetItemStockLimitsInput extends ItemStockLimits {
  readonly id: ItemId;
}

export interface AddItemVariantInput extends ItemVariantData {
  readonly item_id: ItemId;
}

export interface UpdateItemVariantInput extends AddItemVariantInput {
  readonly variant_id: ItemVariantId;
}

export interface ItemVariantIdInput {
  readonly item_id: ItemId;
  readonly variant_id: ItemVariantId;
}

export interface FindItemByEanInput {
  readonly ean: string;
}
