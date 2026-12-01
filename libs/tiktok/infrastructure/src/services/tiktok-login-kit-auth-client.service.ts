import type { OAuthToken } from '@toxictoast/shared-application';
import { ValidationError, type Clock } from '@toxictoast/shared-kernel';
import type {
  TikTokAuthClient,
  TikTokAuthorization,
} from '@toxictoast/tiktok-application';
import {
  TIKTOK_API,
  TIKTOK_API_FIELDS,
  TIKTOK_API_PARAMS,
  TIKTOK_API_PATHS,
  TIKTOK_INFRASTRUCTURE_MESSAGES,
} from '../constants/index.js';
import type { TikTokTokenResponse, TikTokUserInfo } from '../data/index.js';
import {
  isTikTokInvalidGrant,
  profileFromApi,
  tokenFromResponse,
} from '../functions/index.js';
import type {
  TikTokConfig,
  TikTokTokenRefresher,
} from '../interfaces/index.js';
import type { TikTokApiClient } from './tiktok-api-client.service.js';

/** Login Kit für Web: ohne PKCE, Code gegen Access- und Refresh-Token */
export class TikTokLoginKitAuthClient
  implements TikTokAuthClient, TikTokTokenRefresher
{
  constructor(
    private readonly config: TikTokConfig,
    private readonly api: TikTokApiClient,
    private readonly clock: Clock,
  ) {}

  authorizationUrl(
    state: string,
    redirectUri: string,
    scopes: ReadonlyArray<string>,
  ): string {
    const params = new URLSearchParams({
      client_key: this.config.clientKey,
      response_type: TIKTOK_API_PARAMS.RESPONSE_TYPE_CODE,
      scope: scopes.join(TIKTOK_API.SCOPE_SEPARATOR),
      redirect_uri: redirectUri,
      state,
    });
    return `${TIKTOK_API.AUTHORIZE_URL}?${params.toString()}`;
  }

  async exchangeCode(
    code: string,
    redirectUri: string,
  ): Promise<TikTokAuthorization> {
    const token = this.tokenOf(await this.codeToken(code, redirectUri));
    const info = await this.api.get<TikTokUserInfo>(
      TIKTOK_API_PATHS.USER_INFO,
      TIKTOK_API_FIELDS.USER,
      token.access_token,
    );
    return { profile: profileFromApi(info.user ?? {}), token };
  }

  /** der alte Refresh-Token ist danach verbraucht; den neuen sofort speichern */
  async refresh(refreshToken: string): Promise<OAuthToken> {
    try {
      return this.tokenOf(
        await this.api.token({
          client_key: this.config.clientKey,
          client_secret: this.config.clientSecret,
          grant_type: TIKTOK_API_PARAMS.GRANT_TYPE_REFRESH,
          refresh_token: refreshToken,
        }),
      );
    } catch (error: unknown) {
      if (isTikTokInvalidGrant(error)) {
        throw new ValidationError(
          TIKTOK_INFRASTRUCTURE_MESSAGES.REFRESH_REJECTED,
        );
      }
      throw error;
    }
  }

  private async codeToken(
    code: string,
    redirectUri: string,
  ): Promise<TikTokTokenResponse> {
    try {
      return await this.api.token({
        client_key: this.config.clientKey,
        client_secret: this.config.clientSecret,
        code,
        grant_type: TIKTOK_API_PARAMS.GRANT_TYPE_CODE,
        redirect_uri: redirectUri,
      });
    } catch {
      throw new ValidationError(TIKTOK_INFRASTRUCTURE_MESSAGES.CODE_REJECTED);
    }
  }

  private tokenOf(response: TikTokTokenResponse): OAuthToken {
    const token = tokenFromResponse(response, this.clock.now());
    if (!token) {
      throw new ValidationError(TIKTOK_INFRASTRUCTURE_MESSAGES.NO_ACCESS_TOKEN);
    }
    return token;
  }
}
