import type { Nullable } from '@toxictoast/shared-types';

/** aus GET /{ig-media-id}/insights; welche Werte es gibt, hängt von product_type ab */
export interface InstagramMediaInsights {
  readonly views: Nullable<number>;
  readonly reach: Nullable<number>;
  readonly saves: Nullable<number>;
  readonly shares: Nullable<number>;
  /** nur REELS */
  readonly avg_watch_time_ms: Nullable<number>;
  /** nur REELS */
  readonly total_watch_time_ms: Nullable<number>;
  /** nur FEED (follows) */
  readonly followers_gained: Nullable<number>;
}
