import type { ItemAnemic } from '../anemics/index.js';

/** unter dem Mindestbestand bis zum Zielbestand auffüllen, sonst nichts */
export const restockNeedOf = (
  item: Pick<ItemAnemic, 'min_sku' | 'max_sku'>,
  stock: number,
): number => {
  if (stock >= item.min_sku) {
    return 0;
  }
  return item.max_sku - stock;
};
