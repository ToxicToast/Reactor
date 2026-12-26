import { titledColumns, titledIndices } from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import type { ItemRow } from '../interfaces/index.js';

export const ItemSchema = new EntitySchema<ItemRow>({
  name: 'Item',
  tableName: 'items',
  columns: {
    ...titledColumns,
    category_id: { type: 'uuid' },
    min_sku: { type: 'int' },
    max_sku: { type: 'int' },
  },
  indices: [
    ...titledIndices('items'),
    { name: 'idx_items_category', columns: ['category_id'] },
  ],
});
