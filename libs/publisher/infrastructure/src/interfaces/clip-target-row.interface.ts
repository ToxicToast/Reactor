import type {
  ClipTargetStatus,
  Platform,
  YouTubePrivacy,
} from '@toxictoast/publisher-domain';
import type { Nullable } from '@toxictoast/shared-types';

export interface ClipTargetRow {
  clip_id: string;
  platform: Platform;
  status: ClipTargetStatus;
  title: Nullable<string>;
  caption: Nullable<string>;
  privacy: Nullable<YouTubePrivacy>;
  remote_id: Nullable<string>;
  post_remote_id: Nullable<string>;
  attempts: number;
  next_attempt_at: Nullable<Date>;
  lease_expires_at: Nullable<Date>;
  last_error: Nullable<string>;
  published_at: Nullable<Date>;
}
