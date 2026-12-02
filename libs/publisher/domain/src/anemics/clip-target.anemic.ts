import type { Nullable } from '@toxictoast/shared-types';
import type {
  ClipTargetStatus,
  Platform,
  YouTubePrivacy,
} from '../types/index.js';

/** ein Ziel des Clips auf einer Plattform; Teil des Clip-Aggregats */
export interface ClipTargetAnemic {
  readonly platform: Platform;
  readonly status: ClipTargetStatus;
  /** YouTube-Titel */
  readonly title: Nullable<string>;
  /** Instagram-Caption bzw. YouTube-Beschreibung */
  readonly caption: Nullable<string>;
  readonly privacy: Nullable<YouTubePrivacy>;
  readonly remote_id: Nullable<string>;
  /** begonnene Versuche; zählt beim Abholen */
  readonly attempts: number;
  readonly next_attempt_at: Nullable<Date>;
  readonly lease_expires_at: Nullable<Date>;
  readonly last_error: Nullable<string>;
  readonly published_at: Nullable<Date>;
}
