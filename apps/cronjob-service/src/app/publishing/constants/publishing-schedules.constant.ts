/** alle 5 Minuten; ein geplanter Clip geht höchstens so spät raus */
export const PUBLISHING_SCHEDULES = {
  CLIPS_PUBLISH: {
    PATTERN_ENV: 'PUBLISHING_CLIPS_PUBLISH_CRON',
    DEFAULT_PATTERN: '*/5 * * * *',
  },
} as const;
