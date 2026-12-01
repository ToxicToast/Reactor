import {
  CompleteOAuthUseCase,
  type DomainPersistence,
  type OAuthTokenStore,
} from '@toxictoast/shared-application';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  InstagramAccountAnemic,
  InstagramAccountData,
  InstagramAccountDomain,
  InstagramAccountFactory,
  InstagramAccountId,
  InstagramAccountRepository,
} from '@toxictoast/instagram-domain';
import { INSTAGRAM_SCOPES } from '../constants/index.js';
import type {
  InstagramAuthClient,
  InstagramAuthorization,
} from '../interfaces/index.js';

export class CompleteInstagramAuthorizationUseCase extends CompleteOAuthUseCase<
  InstagramAccountAnemic,
  InstagramAccountDomain,
  InstagramAccountData,
  InstagramAuthorization
> {
  constructor(
    factory: InstagramAccountFactory,
    private readonly accounts: InstagramAccountRepository,
    persistence: DomainPersistence,
    auth: InstagramAuthClient,
    tokens: OAuthTokenStore<InstagramAccountId>,
  ) {
    super(factory, accounts, persistence, auth, tokens, INSTAGRAM_SCOPES);
  }

  protected dataOf(
    authorization: InstagramAuthorization,
  ): InstagramAccountData {
    return {
      instagram_id: authorization.profile.instagram_id,
      username: authorization.profile.username,
      page_id: authorization.page_id,
      scopes: authorization.token.scopes,
    };
  }

  protected findExisting(
    data: InstagramAccountData,
  ): Promise<Nullable<InstagramAccountAnemic>> {
    return this.accounts.findByInstagramId(data.instagram_id);
  }

  /** Instagram hat kein Push wie EventSub; die Zahlen holt der Cronjob */
  protected afterConnect(): Promise<void> {
    return Promise.resolve();
  }
}
