export const FOODFOLIO_SCHEDULES = {
  /** morgens, damit die Meldung vor dem Einkauf da ist */
  EXPIRY_WARNING: {
    PATTERN_ENV: 'FOODFOLIO_EXPIRY_WARNING_CRON',
    DEFAULT_PATTERN: '0 7 * * *',
  },
} as const;
