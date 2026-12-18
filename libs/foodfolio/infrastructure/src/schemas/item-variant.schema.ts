import { titledColumns } from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import { FOODFOLIO_COLUMNS } from '../constants/index.js';
import type { ItemVariantRow } from '../interfaces/index.js';

export const ItemVariantSchema = new EntitySchema<ItemVariantRow>({
  name: 'ItemVariant',
  tableName: 'item_variants',
  columns: {
    ...titledColumns,
    item_id: { type: 'uuid' },
    company_id: { type: 'uuid', nullable: true },
    packaging_id: { type: 'uuid', nullable: true },
    /** double statt numeric, damit TypeORM eine Zahl liefert */
    amount: { type: 'double precision' },
    unit: { type: 'varchar', length: FOODFOLIO_COLUMNS.UNIT_LENGTH },
  },
  indices: [
    { name: 'idx_item_variants_item', columns: ['item_id'] },
    {
      name: 'uq_item_variants_item_title',
      columns: ['item_id', 'title'],
      unique: true,
      where: 'deleted_at IS NULL',
    },
  ],
});
