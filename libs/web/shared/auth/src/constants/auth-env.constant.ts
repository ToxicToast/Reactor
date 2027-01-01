/** aus den .env-Dateien der jeweiligen App; Vite setzt die Werte beim Build ein */
export const AUTH_ENV = {
  AUTHORITY: import.meta.env.VITE_AUTH_AUTHORITY as string,
  CLIENT_ID: import.meta.env.VITE_AUTH_CLIENT_ID as string,
} as const;
