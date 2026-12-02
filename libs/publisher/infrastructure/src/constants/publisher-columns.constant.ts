export const PUBLISHER_COLUMNS = {
  PLATFORM_LENGTH: 16,
  /** YouTube 11, Instagram ~17, TikTok ~19 Zeichen; mit Reserve */
  REMOTE_ID_LENGTH: 64,
  HANDLE_LENGTH: 100,
  NAME_LENGTH: 200,
  ORIGIN_LENGTH: 16,
  /** längster Wert: partially_published */
  STATUS_LENGTH: 24,
  MIME_TYPE_LENGTH: 100,
  /** clips/<uuid>.<endung> mit Reserve */
  OBJECT_KEY_LENGTH: 300,
  PRIVACY_LENGTH: 16,
} as const;
