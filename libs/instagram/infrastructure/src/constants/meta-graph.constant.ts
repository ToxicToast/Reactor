export const META_GRAPH = {
  BASE_URL: 'https://graph.facebook.com',
  DIALOG_URL: 'https://www.facebook.com',
  /** laut Bericht seit 04.11.2026; der Changelog nannte zuletzt noch v26.0 */
  VERSION: 'v27.0',
  /** der Login-Dialog nimmt Berechtigungen kommagetrennt */
  SCOPE_SEPARATOR: ',',
  FIELD_SEPARATOR: ',',
  /** POST-Parameter gehen als Formular, nicht als JSON */
  FORM_CONTENT_TYPE: 'application/x-www-form-urlencoded',
} as const;
