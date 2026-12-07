export const META_GRAPH_PARAMS = {
  RESPONSE_TYPE_CODE: 'code',
  /** langlebiger User-Token, ca. 60 Tage; ein daraus geholter Page-Token läuft nicht ab */
  GRANT_TYPE_EXCHANGE: 'fb_exchange_token',
  PERMISSION_GRANTED: 'granted',
  MEDIA_TYPE_REELS: 'REELS',
} as const;
