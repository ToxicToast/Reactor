import type { OAuthToken } from '@toxictoast/shared-application';
import { normalizeScopes, ValidationError } from '@toxictoast/shared-kernel';
import { TIME_MS, type Nullable } from '@toxictoast/shared-types';
import type { Credentials } from 'google-auth-library';
import {
  GOOGLE_OAUTH,
  YOUTUBE_INFRASTRUCTURE_MESSAGES,
} from '../constants/index.js';

export class GoogleCredentialsMapper {
  toCredentials(token: OAuthToken): Credentials {
    return {
      access_token: token.access_token,
      refresh_token: token.refresh_token,
      expiry_date:
        token.expires_in === null
          ? null
          : token.obtained_at.getTime() + token.expires_in * TIME_MS.SECOND,
      scope: token.scopes.join(GOOGLE_OAUTH.SCOPE_SEPARATOR),
    };
  }

  /** beim Refresh schickt Google meist keinen Refresh-Token und keine Scopes mit; dann gelten die bisherigen */
  toToken(
    credentials: Credentials,
    obtainedAt: Date,
    previous: Nullable<OAuthToken> = null,
  ): OAuthToken {
    if (!credentials.access_token) {
      throw new ValidationError(
        YOUTUBE_INFRASTRUCTURE_MESSAGES.NO_ACCESS_TOKEN,
      );
    }
    return {
      access_token: credentials.access_token,
      refresh_token:
        credentials.refresh_token ?? previous?.refresh_token ?? null,
      scopes: credentials.scope
        ? normalizeScopes(credentials.scope.split(GOOGLE_OAUTH.SCOPE_SEPARATOR))
        : [...(previous?.scopes ?? [])],
      expires_in: credentials.expiry_date
        ? Math.max(
            0,
            Math.round(
              (credentials.expiry_date - obtainedAt.getTime()) / TIME_MS.SECOND,
            ),
          )
        : null,
      obtained_at: obtainedAt,
    };
  }
}
