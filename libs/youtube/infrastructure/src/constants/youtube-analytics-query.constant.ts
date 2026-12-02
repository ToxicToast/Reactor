export const YOUTUBE_ANALYTICS_QUERY = {
  IDS: 'channel==MINE',
  /** die API kennt keinen Lifetime-Modus; ein Start vor dem ersten Upload ergibt kumulative Werte */
  START_DATE: '2020-01-01',
  VIDEO_FILTER: 'video==',
  METRIC_SEPARATOR: ',',
  /** YYYY-MM-DD aus toISOString; ein anderes Format nimmt die API nicht */
  DATE_LENGTH: 10,
} as const;
