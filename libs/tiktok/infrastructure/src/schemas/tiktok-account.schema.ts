import { anemicColumns } from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import type { TikTokAccountRow } from '../interfaces/index.js';

export const TikTokAccountSchema = new EntitySchema<TikTokAccountRow>({
  name: 'TikTokAccount',
  tableName: 'tiktok_accounts',
  columns: {
    ...anemicColumns,
    /** Format und Länge nicht dokumentiert, daher text */
    open_id: { type: 'text' },
    username: { type: 'text' },
    scopes: { type: 'text', array: true },
    connected: { type: 'boolean' },
  },
  uniques: [
    {
      name: 'uq_tiktok_accounts_open_id',
      columns: ['open_id'],
    },
  ],
});
