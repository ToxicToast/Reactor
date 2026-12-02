/** täglich nachts nach YouTube; die Kennzahlen einzelner Beiträge holt der Social-Job */
export const INSTAGRAM_SCHEDULES = {
  ACCOUNT_SYNC: {
    PATTERN_ENV: 'INSTAGRAM_ACCOUNT_SYNC_CRON',
    DEFAULT_PATTERN: '30 4 * * *',
  },
  POSTS_SYNC: {
    PATTERN_ENV: 'INSTAGRAM_POSTS_SYNC_CRON',
    DEFAULT_PATTERN: '45 4 * * *',
  },
} as const;
