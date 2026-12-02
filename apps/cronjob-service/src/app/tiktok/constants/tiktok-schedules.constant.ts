/** täglich nachts nach Instagram; die Kennzahlen einzelner Videos holt der Social-Job */
export const TIKTOK_SCHEDULES = {
  ACCOUNT_SYNC: {
    PATTERN_ENV: 'TIKTOK_ACCOUNT_SYNC_CRON',
    DEFAULT_PATTERN: '0 5 * * *',
  },
  POSTS_SYNC: {
    PATTERN_ENV: 'TIKTOK_POSTS_SYNC_CRON',
    DEFAULT_PATTERN: '15 5 * * *',
  },
} as const;
