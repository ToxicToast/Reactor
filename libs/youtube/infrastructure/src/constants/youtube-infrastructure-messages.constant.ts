export const YOUTUBE_INFRASTRUCTURE_MESSAGES = {
  CODE_REJECTED: 'Google rejected the authorization code',
  NO_CHANNEL: 'Google returned a token without a YouTube channel',
  NO_UPLOADS_PLAYLIST: 'YouTube returned a channel without an uploads playlist',
  NO_ACCESS_TOKEN: 'Google returned no access token',
  REFRESH_NOT_STORED: 'Storing the refreshed YouTube token failed',
  ANALYTICS_FAILED: 'Reading YouTube analytics failed',
} as const;
