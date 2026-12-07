import type { Nullable } from '@toxictoast/shared-types';
import type { ClipTargetAnemic } from '../anemics/index.js';
import type { ClipId, ClipStatus, ClipUploadStatus } from '../types/index.js';

export interface ClipEventPayload {
  readonly id: ClipId;
  readonly object_key: string;
  readonly filename: string;
  readonly mime_type: string;
  readonly size: number;
  readonly upload_status: ClipUploadStatus;
  readonly publish_at: Date;
  readonly status: ClipStatus;
  readonly twitch_stream_id: Nullable<string>;
  /** ohne Lease und Wiederholungszeitpunkt; die sind Betriebsdetail */
  readonly targets: ReadonlyArray<
    Pick<
      ClipTargetAnemic,
      | 'platform'
      | 'status'
      | 'remote_id'
      | 'post_remote_id'
      | 'attempts'
      | 'last_error'
      | 'published_at'
    >
  >;
  readonly created_at: Date;
  readonly updated_at: Nullable<Date>;
  readonly deleted_at: Nullable<Date>;
}
