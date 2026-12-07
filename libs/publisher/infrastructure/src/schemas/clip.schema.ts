import { CLIP_LIMITS } from '@toxictoast/publisher-domain';
import { anemicColumns } from '@toxictoast/shared-persistence';
import { EntitySchema } from 'typeorm';
import { PUBLISHER_COLUMNS } from '../constants/index.js';
import type { ClipRow } from '../interfaces/index.js';
import { remoteIdColumn } from './publisher.columns.js';

export const ClipSchema = new EntitySchema<ClipRow>({
  name: 'Clip',
  tableName: 'clips',
  columns: {
    ...anemicColumns,
    object_key: {
      type: 'varchar',
      length: PUBLISHER_COLUMNS.OBJECT_KEY_LENGTH,
    },
    filename: { type: 'varchar', length: CLIP_LIMITS.FILENAME_MAX },
    mime_type: { type: 'varchar', length: PUBLISHER_COLUMNS.MIME_TYPE_LENGTH },
    /** höchstens 500 MB; passt in int */
    size: { type: 'int' },
    upload_status: {
      type: 'varchar',
      length: PUBLISHER_COLUMNS.STATUS_LENGTH,
    },
    publish_at: { type: 'timestamptz' },
    status: { type: 'varchar', length: PUBLISHER_COLUMNS.STATUS_LENGTH },
    twitch_stream_id: { ...remoteIdColumn, nullable: true },
  },
  uniques: [{ name: 'uq_clips_object_key', columns: ['object_key'] }],
  indices: [
    { name: 'idx_clips_due', columns: ['status', 'publish_at'] },
    /** alle Clips eines Streams */
    { name: 'idx_clips_twitch_stream', columns: ['twitch_stream_id'] },
  ],
});
