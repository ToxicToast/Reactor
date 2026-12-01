/** Namen wie in GET /{ig-media-id}/insights */
export const INSTAGRAM_INSIGHT_METRICS = {
  VIEWS: 'views',
  REACH: 'reach',
  SAVED: 'saved',
  SHARES: 'shares',
  FOLLOWS: 'follows',
  /** Millisekunden */
  REELS_AVG_WATCH_TIME: 'ig_reels_avg_watch_time',
  /** Millisekunden */
  REELS_TOTAL_WATCH_TIME: 'ig_reels_video_view_total_time',
} as const;
