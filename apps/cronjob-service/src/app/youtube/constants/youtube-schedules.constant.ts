/** täglich nachts; die Kennzahlen einzelner Videos holt der Social-Job im Takt ihres Alters */
export const YOUTUBE_SCHEDULES = {
  ACCOUNT_SYNC: {
    PATTERN_ENV: 'YOUTUBE_ACCOUNT_SYNC_CRON',
    DEFAULT_PATTERN: '0 4 * * *',
  },
  POSTS_SYNC: {
    PATTERN_ENV: 'YOUTUBE_POSTS_SYNC_CRON',
    DEFAULT_PATTERN: '15 4 * * *',
  },
} as const;
