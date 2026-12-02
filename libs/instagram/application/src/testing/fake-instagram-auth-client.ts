import type { Nullable } from '@toxictoast/shared-types';
import { INSTAGRAM_SCOPES } from '../constants/index.js';
import type {
  InstagramAuthClient,
  InstagramAuthorization,
} from '../interfaces/index.js';
import { INSTAGRAM_ID, PAGE_ID } from './instagram-account-anemic.fixture.js';
import { TEST_NOW } from './test-domain-context.js';

export class FakeInstagramAuthClient implements InstagramAuthClient {
  authorization: InstagramAuthorization = {
    profile: {
      instagram_id: INSTAGRAM_ID,
      username: 'toxictoastttv',
      name: 'ToxicToast',
      followers: 80,
      media_count: 30,
    },
    page_id: PAGE_ID,
    token: {
      access_token: 'page-token',
      refresh_token: null,
      scopes: [...INSTAGRAM_SCOPES],
      expires_in: null,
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
    return `https://www.facebook.com/dialog/oauth?${params.toString()}`;
  }

  async exchangeCode(): Promise<InstagramAuthorization> {
    if (this.rejectWith) {
      throw this.rejectWith;
    }
    return this.authorization;
  }
}
