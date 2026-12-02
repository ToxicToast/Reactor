import type { Nullable } from '@toxictoast/shared-types';
import { TIKTOK_SCOPES } from '../constants/index.js';
import type {
  TikTokAuthClient,
  TikTokAuthorization,
} from '../interfaces/index.js';
import { OPEN_ID } from './tiktok-account-anemic.fixture.js';
import { TEST_NOW } from './test-domain-context.js';

export class FakeTikTokAuthClient implements TikTokAuthClient {
  authorization: TikTokAuthorization = {
    profile: {
      open_id: OPEN_ID,
      username: 'toxictoast',
      display_name: 'ToxicToast',
      followers: 120,
      video_count: 25,
    },
    token: {
      access_token: 'access-token',
      refresh_token: 'refresh-token',
      scopes: [...TIKTOK_SCOPES],
      expires_in: 7200,
      obtained_at: TEST_NOW,
    },
  };

  rejectWith: Nullable<Error> = null;

  authorizationUrl(
    state: string,
    redirectUri: string,
    scopes: ReadonlyArray<string>,
  ): string {
    const params = new URLSearchParams({
      state,
      redirect_uri: redirectUri,
      scope: scopes.join(','),
    });
    return `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`;
  }

  async exchangeCode(): Promise<TikTokAuthorization> {
    if (this.rejectWith) {
      throw this.rejectWith;
    }
    return this.authorization;
  }
}
