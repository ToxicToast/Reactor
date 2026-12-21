import { ITEM_DETAIL_LIMITS } from '@toxictoast/foodfolio-domain';
import { TITLED } from '@toxictoast/shared-kernel';
import {
  anemicColumns,
  numericTransformer,
} from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import { FOODFOLIO_COLUMNS } from '../constants/index.js';
import type { ItemDetailRow } from '../interfaces/index.js';

export const ItemDetailSchema = new EntitySchema<ItemDetailRow>({
  name: 'ItemDetail',
  tableName: 'item_details',
  columns: {
    ...anemicColumns,
    item_id: { type: 'uuid' },
    variant_id: { type: 'uuid' },
    location_id: { type: 'uuid' },
    item_title: { type: 'varchar', length: TITLED.TITLE_MAX },
    variant_title: { type: 'varchar', length: TITLED.TITLE_MAX },
    location_title: { type: 'varchar', length: TITLED.TITLE_MAX },
    warehouse_id: { type: 'uuid', nullable: true },
    price: {
      type: 'numeric',
      precision: FOODFOLIO_COLUMNS.PRICE_PRECISION,
      scale: FOODFOLIO_COLUMNS.PRICE_SCALE,
      nullable: true,
      transformer: numericTransformer,
    },
    art_no: {
      type: 'varchar',
      length: ITEM_DETAIL_LIMITS.ART_NO_MAX,
      nullable: true,
    },
    returnable: { type: 'boolean', default: false },
    purchased_at: { type: 'timestamptz' },
    expires_at: { type: 'timestamptz', nullable: true },
    opened_at: { type: 'timestamptz', nullable: true },
    consumed_at: { type: 'timestamptz', nullable: true },
    discarded_at: { type: 'timestamptz', nullable: true },
    expiry_warned_at: { type: 'timestamptz', nullable: true },
    expired_warned_at: { type: 'timestamptz', nullable: true },
  },
  indices: [
    /** der Bestand je Item: nur offene Packungen */
    {
      name: 'idx_item_details_stock',
      columns: ['item_id', 'expires_at'],
      where:
        'deleted_at IS NULL AND consumed_at IS NULL AND discarded_at IS NULL',
    },
    { name: 'idx_item_details_location', columns: ['location_id'] },
    /** der tägliche Lauf: offene Packungen mit Datum, die noch nicht als abgelaufen gemeldet sind */
    {
      name: 'idx_item_details_expiry',
      columns: ['expires_at'],
      where:
        'deleted_at IS NULL AND consumed_at IS NULL AND discarded_at IS NULL AND expired_warned_at IS NULL',
    },
  ],
});
