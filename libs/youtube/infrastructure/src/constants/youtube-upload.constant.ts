export const YOUTUBE_UPLOAD = {
  /** resumable: die Session-URL kommt im Location-Header zurück */
  SESSION_URL:
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet%2Cstatus',
  VIDEO_CONTENT_TYPE: 'video/*',
  JSON_CONTENT_TYPE: 'application/json; charset=UTF-8',
  /** "bytes=0-262143": bestätigt bis einschließlich 262143 */
  CONFIRMED_RANGE: /bytes=\d+-(\d+)/,
  /** Node-fetch verlangt das, um einen Stream als Body zu senden */
  DUPLEX: 'half',
  /** Google-Fehler, bei denen ein späterer Versuch nichts ändert */
  PERMANENT_REASONS: [
    'quotaExceeded',
    'uploadLimitExceeded',
    'forbidden',
    'youtubeSignupRequired',
    'invalidTitle',
    'invalidDescription',
  ],
  /** Refresh-Token widerrufen oder abgelaufen: nur neu verbinden hilft */
  TOKEN_REJECTED_ERROR: 'invalid_grant',
} as const;
