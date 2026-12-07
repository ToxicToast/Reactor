import { TIME_S } from '@toxictoast/shared-types';

export const TIKTOK_API = {
  BASE_URL: 'https://open.tiktokapis.com',
  AUTHORIZE_URL: 'https://www.tiktok.com/v2/auth/authorize/',
  /** Login und fields nehmen Listen kommagetrennt */
  SCOPE_SEPARATOR: ',',
  FIELD_SEPARATOR: ',',
  /** Obergrenze für max_count in video/list und für video_ids in video/query */
  MAX_VIDEOS_PER_REQUEST: 20,
  /** bei Erfolg steht error.code = "ok" im Body */
  OK_CODE: 'ok',
  JSON_CONTENT_TYPE: 'application/json',
  /** der Token-Endpunkt nimmt nur Formulare */
  FORM_CONTENT_TYPE: 'application/x-www-form-urlencoded',
  /** so lange vor Ablauf wird der Access-Token (2 Stunden) erneuert */
  REFRESH_MARGIN_SECONDS: 5 * TIME_S.MINUTE,
  /**
   * Ganzzahlen ab 16 Stellen, als Wert oder in einer Liste; JSON.parse rundet
   * sie (Video-IDs als int64 in publicaly_available_post_id), deshalb als Text lesen
   */
  BIG_INTEGER_PATTERN: /([:[,]\s*)(-?\d{16,})(?=\s*[,\]}])/g,
  BIG_INTEGER_AS_TEXT: '$1"$2"',
} as const;
