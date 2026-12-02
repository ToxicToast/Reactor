export const GOOGLE_OAUTH = {
  /** ohne offline gibt Google keinen Refresh-Token heraus */
  ACCESS_TYPE: 'offline',
  /** den Refresh-Token gibt es nur bei einer Zustimmung; ohne consent fehlt er beim erneuten Verbinden */
  PROMPT: 'consent',
  /** Scopes kommen und gehen als ein String */
  SCOPE_SEPARATOR: ' ',
} as const;
