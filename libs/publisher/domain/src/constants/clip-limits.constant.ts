import { TIME_MS } from '@toxictoast/shared-types';

export const CLIP_LIMITS = {
  /** übernommen aus WEB_MAX_UPLOAD_SIZE_MB des alten Publishers */
  MAX_SIZE_BYTES: 500 * 1024 * 1024,
  MIME_TYPES: ['video/mp4', 'video/quicktime', 'video/webm'],
  FILENAME_MAX: 255,
  YOUTUBE_TITLE_MAX: 100,
  YOUTUBE_DESCRIPTION_MAX: 5000,
  INSTAGRAM_CAPTION_MAX: 2200,
  INSTAGRAM_HASHTAGS_MAX: 30,
  /** so viele Versuche je Ziel; der alte Publisher: erster Versuch plus MAX_RETRIES=3 */
  MAX_ATTEMPTS: 4,
  /** RETRY_DELAY_MINUTES des alten Publishers */
  RETRY_DELAY_MS: 30 * TIME_MS.MINUTE,
  /** so lange gehört ein abgeholtes Ziel dem Abholer; danach darf es erneut abgeholt werden */
  LEASE_MS: 30 * TIME_MS.MINUTE,
  ERROR_MAX: 500,
  /** Datei eines komplett veröffentlichten Clips bleibt so lange nach dem letzten Ziel */
  PURGE_PUBLISHED_AFTER_MS: 7 * TIME_MS.DAY,
  /** ein nie bestätigter Upload; die Upload-URL gilt nur eine Stunde */
  PURGE_PENDING_AFTER_MS: TIME_MS.DAY,
  /** Twitch-Stream-IDs sind Ziffernfolgen; 64 wie remote_id in der Datenbank */
  TWITCH_STREAM_ID_PATTERN: /^\d{1,64}$/,
} as const;
