/** aus den .env-Dateien der jeweiligen App */
export const API_ENV = {
  URL: import.meta.env.VITE_API_URL as string,
} as const;
