import { CLIP_LIMITS } from '@toxictoast/publisher-domain';
import { EntitySchema } from 'typeorm';
import { PUBLISHER_COLUMNS } from '../constants/index.js';
import type { ClipTargetRow } from '../interfaces/index.js';
import { platformColumn, remoteIdColumn } from './publisher.columns.js';

export const ClipTargetSchema = new EntitySchema<ClipTargetRow>({
  name: 'ClipTarget',
  tableName: 'clip_targets',
  columns: {
    clip_id: { type: 'uuid', primary: true },
    platform: { ...platformColumn, primary: true },
    status: { type: 'varchar', length: PUBLISHER_COLUMNS.STATUS_LENGTH },
    title: {
      type: 'varchar',
      length: CLIP_LIMITS.YOUTUBE_TITLE_MAX,
      nullable: true,
    },
    caption: { type: 'text', nullable: true },
    privacy: {
      type: 'varchar',
      length: PUBLISHER_COLUMNS.PRIVACY_LENGTH,
      nullable: true,
    },
    remote_id: { ...remoteIdColumn, nullable: true },
    post_remote_id: { ...remoteIdColumn, nullable: true },
    attempts: { type: 'int' },
    next_attempt_at: { type: 'timestamptz', nullable: true },
    lease_expires_at: { type: 'timestamptz', nullable: true },
    last_error: {
      type: 'varchar',
      length: CLIP_LIMITS.ERROR_MAX,
      nullable: true,
    },
    published_at: { type: 'timestamptz', nullable: true },
  },
  indices: [
    { name: 'idx_clip_targets_status', columns: ['status'] },
    /** der Sync fragt je Post nach, ob ein Ziel darauf zeigt */
    { name: 'idx_clip_targets_post', columns: ['platform', 'post_remote_id'] },
  ],
});
