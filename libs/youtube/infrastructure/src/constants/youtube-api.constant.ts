export const YOUTUBE_API = {
  DATA_VERSION: 'v3',
  ANALYTICS_VERSION: 'v2',
  /** Höchstwert für maxResults bei playlistItems.list */
  PAGE_SIZE: 50,
  /** Höchstzahl an IDs je videos.list */
  IDS_PER_REQUEST: 50,
  /** list kostet unabhängig von der Zahl der parts eine Quota-Einheit */
  CHANNEL_PARTS: ['snippet', 'statistics', 'contentDetails'],
  PLAYLIST_ITEM_PARTS: ['contentDetails'],
  /** status für privacyStatus: nur öffentliche Videos zählen */
  VIDEO_PARTS: ['snippet', 'contentDetails', 'statistics', 'status'],
} as const;
