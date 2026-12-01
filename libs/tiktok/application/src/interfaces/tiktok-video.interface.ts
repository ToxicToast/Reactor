import type { Nullable } from '@toxictoast/shared-types';

/** ein öffentliches Video samt Kennzahlen, wie /v2/video/list/ und /v2/video/query/ es liefern */
export interface TikTokVideo {
  readonly video_id: string;
  /** Titel, sonst die Beschreibung; gekürzt wird im publisher-service */
  readonly caption: Nullable<string>;
  readonly share_url: string;
  readonly published_at: Date;
  readonly duration_seconds: Nullable<number>;
  readonly views: Nullable<number>;
  readonly likes: Nullable<number>;
  readonly comments: Nullable<number>;
  readonly shares: Nullable<number>;
}
