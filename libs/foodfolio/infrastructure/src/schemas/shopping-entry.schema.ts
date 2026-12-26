import { TITLED } from '@toxictoast/shared-kernel';
import { anemicColumns } from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import type { ShoppingEntryRow } from '../interfaces/index.js';

export const ShoppingEntrySchema = new EntitySchema<ShoppingEntryRow>({
  name: 'ShoppingEntry',
  tableName: 'shopping_entries',
  columns: {
    ...anemicColumns,
    title: { type: 'varchar', length: TITLED.TITLE_MAX, nullable: true },
    item_id: { type: 'uuid', nullable: true },
    quantity: { type: 'int' },
    done_at: { type: 'timestamptz', nullable: true },
  },
  indices: [
    /** ein Kauf sucht die offenen Einträge seines Items */
    {
      name: 'idx_shopping_entries_open_item',
      columns: ['item_id'],
      where: 'deleted_at IS NULL AND done_at IS NULL',
    },
  ],
});
