import type { Nullable } from '@toxictoast/shared-types';

export interface PublicationCheckpointRow {
  clip_id: string;
  resume_token: Nullable<string>;
  remote_id: Nullable<string>;
  updated_at: Date;
}
