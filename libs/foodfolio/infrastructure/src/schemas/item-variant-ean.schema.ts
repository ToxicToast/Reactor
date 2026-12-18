import { EntitySchema } from 'typeorm';
import { FOODFOLIO_COLUMNS } from '../constants/index.js';
import type { ItemVariantEanRow } from '../interfaces/index.js';

export const ItemVariantEanSchema = new EntitySchema<ItemVariantEanRow>({
  name: 'ItemVariantEan',
  tableName: 'item_variant_eans',
  columns: {
    variant_id: { type: 'uuid', primary: true },
    ean: {
      type: 'varchar',
      length: FOODFOLIO_COLUMNS.EAN_LENGTH,
      primary: true,
    },
    active: { type: 'boolean' },
  },
  indices: [
    /** die Domain prüft, der Index fängt nur Wettläufe ab; der Scan sucht hierüber */
    {
      name: 'uq_item_variant_eans_ean',
      columns: ['ean'],
      unique: true,
      where: 'active',
    },
  ],
});
