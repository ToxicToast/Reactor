import type { ItemAnemic, ItemVariantAnemic } from '../anemics/index.js';

export type ItemStockLimits = Pick<ItemAnemic, 'min_sku' | 'max_sku'>;

export interface ItemData extends ItemStockLimits {
  readonly title: string;
  readonly category_id: ItemAnemic['category_id'];
}

export type ItemVariantData = Pick<
  ItemVariantAnemic,
  'company_id' | 'packaging_id' | 'title' | 'amount' | 'unit' | 'eans'
>;
