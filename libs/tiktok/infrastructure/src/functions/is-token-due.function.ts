import type { OAuthToken } from '@toxictoast/shared-application';
import { TIME_MS } from '@toxictoast/shared-types';
import { TIKTOK_API } from '../constants/index.js';

/** läuft der Token in den nächsten Minuten ab? Ohne Laufzeit nie */
export const isTokenDue = (token: OAuthToken, now: Date): boolean => {
  if (token.expires_in === null) {
    return false;
  }
  const renewAt =
    token.obtained_at.getTime() +
    (token.expires_in - TIKTOK_API.REFRESH_MARGIN_SECONDS) * TIME_MS.SECOND;
  return now.getTime() >= renewAt;
};
