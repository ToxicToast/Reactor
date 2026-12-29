import type { ItemAnemic, ItemId } from '@toxictoast/foodfolio-domain';
import type { ItemStockLevel } from '../data/index.js';

/** jedes Item mit seinem Bestand; Items ohne Packungen haben 0; nach Titel sortiert */
export const stockLevelsOf = (
  items: ReadonlyArray<ItemAnemic>,
  stock: ReadonlyMap<ItemId, number>,
): Array<ItemStockLevel> => {
  return items
    .map((item) => {
      return {
        item_id: item.id,
        title: item.title,
        category_id: item.category_id,
        stock: stock.get(item.id) ?? 0,
        min_sku: item.min_sku,
        max_sku: item.max_sku,
      };
    })
    .sort((left, right) => left.title.localeCompare(right.title));
};
