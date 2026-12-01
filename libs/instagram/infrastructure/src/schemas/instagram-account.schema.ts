import { anemicColumns } from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import type { InstagramAccountRow } from '../interfaces/index.js';

export const InstagramAccountSchema = new EntitySchema<InstagramAccountRow>({
  name: 'InstagramAccount',
  tableName: 'instagram_accounts',
  columns: {
    ...anemicColumns,
    /** Ziffernfolgen; Länge nicht dokumentiert, daher text */
    instagram_id: { type: 'text' },
    username: { type: 'text' },
    page_id: { type: 'text' },
    scopes: { type: 'text', array: true },
    connected: { type: 'boolean' },
  },
  uniques: [
    {
      name: 'uq_instagram_accounts_instagram_id',
      columns: ['instagram_id'],
    },
  ],
});
