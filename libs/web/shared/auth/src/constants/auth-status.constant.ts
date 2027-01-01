export const AUTH_STATUS = {
  /** beim Start, bis feststeht, ob ein Token da ist */
  UNKNOWN: 'unknown',
  ANONYMOUS: 'anonymous',
  AUTHENTICATED: 'authenticated',
} as const;
