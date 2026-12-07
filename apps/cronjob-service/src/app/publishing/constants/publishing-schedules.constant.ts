export const PUBLISHING_SCHEDULES = {
  /** alle 5 Minuten; ein geplanter Clip geht höchstens so spät raus */
  CLIPS_PUBLISH: {
    PATTERN_ENV: 'PUBLISHING_CLIPS_PUBLISH_CRON',
    DEFAULT_PATTERN: '*/5 * * * *',
  },
  /** nachts, nach den Syncs um 04:xx noch frei */
  CLIPS_PURGE: {
    PATTERN_ENV: 'PUBLISHING_CLIPS_PURGE_CRON',
    DEFAULT_PATTERN: '45 3 * * *',
  },
  /** stündlich; ein TikTok-Entwurf wird erst nach dem Posten in der App zum Post */
  CLIPS_LINK: {
    PATTERN_ENV: 'PUBLISHING_CLIPS_LINK_CRON',
    DEFAULT_PATTERN: '20 * * * *',
  },
} as const;
