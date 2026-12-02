/** so dicht wie der kürzeste Takt im publisher (15 Minuten bei jungen Posts) */
export const SOCIAL_SCHEDULES = {
  POST_METRICS_SYNC: {
    PATTERN_ENV: 'SOCIAL_POST_METRICS_SYNC_CRON',
    DEFAULT_PATTERN: '*/15 * * * *',
  },
} as const;
