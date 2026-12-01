import type { OAuthTokenStore } from '@toxictoast/shared-application';
import type {
  InstagramAccountAnemic,
  InstagramAccountId,
} from '@toxictoast/instagram-domain';
import { NotFoundError } from '@toxictoast/shared-kernel';
import { INSTAGRAM_INFRASTRUCTURE_NAMES } from '../constants/index.js';

/** Page-Token aus dem Store; er läuft nicht ab, ein Refresh entfällt */
export class InstagramConnection {
  constructor(private readonly tokens: OAuthTokenStore<InstagramAccountId>) {}

  async pageToken(account: InstagramAccountAnemic): Promise<string> {
    const token = await this.tokens.find(account.id);
    if (!token) {
      throw new NotFoundError(
        INSTAGRAM_INFRASTRUCTURE_NAMES.TOKEN,
        account.instagram_id,
      );
    }
    return token.access_token;
  }
}
