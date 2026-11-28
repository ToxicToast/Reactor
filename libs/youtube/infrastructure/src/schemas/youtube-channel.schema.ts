import { anemicColumns } from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import type { YouTubeChannelRow } from '../interfaces/index.js';

export const YouTubeChannelSchema = new EntitySchema<YouTubeChannelRow>({
  name: 'YouTubeChannel',
  tableName: 'youtube_channels',
  columns: {
    ...anemicColumns,
    youtube_id: { type: 'varchar', length: 24 },
    handle: { type: 'text', nullable: true },
    title: { type: 'text' },
    scopes: { type: 'text', array: true },
    connected: { type: 'boolean' },
  },
  uniques: [
    {
      name: 'uq_youtube_channels_youtube_id',
      columns: ['youtube_id'],
    },
  ],
});
