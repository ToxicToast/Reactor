import type { OAuthToken } from '@toxictoast/shared-application';
import type { Nullable } from '@toxictoast/shared-types';
import type { TikTokTokenResponse } from '../data/index.js';
import { scopesOf } from './scopes-of.function.js';

/** null ohne access_token; der Aufrufer entscheidet, wie er das meldet */
export const tokenFromResponse = (
  response: TikTokTokenResponse,
  now: Date,
): Nullable<OAuthToken> => {
  if (!response.access_token) {
    return null;
  }
  return {
    access_token: response.access_token,
    refresh_token: response.refresh_token ?? null,
    scopes: scopesOf(response.scope),
    expires_in: response.expires_in ?? null,
    obtained_at: now,
  };
};
