import { anemicColumns } from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import { nutrimentColumnOptions } from '../functions/index.js';
import type { OpenFoodFactsProductRow } from '../interfaces/index.js';

export const OpenFoodFactsProductSchema =
  new EntitySchema<OpenFoodFactsProductRow>({
    name: 'OpenFoodFactsProduct',
    tableName: 'openfoodfacts_products',
    columns: {
      ...anemicColumns,
      ean: { type: 'text' },
      name: { type: 'text', nullable: true },
      brand: { type: 'text', nullable: true },
      quantity: { type: 'text', nullable: true },
      amount: { type: 'double precision', nullable: true },
      unit: { type: 'text', nullable: true },
      serving_size: { type: 'text', nullable: true },
      image_url: { type: 'text', nullable: true },
      nutriscore_grade: { type: 'text', nullable: true },
      nova_group: { type: 'int', nullable: true },
      ...nutrimentColumnOptions(),
      categories: { type: 'text', array: true },
      allergens: { type: 'text', array: true },
      raw: { type: 'jsonb' },
      fetched_at: { type: 'timestamptz' },
    },
    indices: [
      /** eine EAN steht einmal im Cache */
      {
        name: 'idx_openfoodfacts_products_ean',
        columns: ['ean'],
        unique: true,
        where: 'deleted_at IS NULL',
      },
    ],
  });
