import {
  CompleteOAuthUseCase,
  type DomainPersistence,
  type OAuthTokenStore,
} from '@toxictoast/shared-application';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  TikTokAccountAnemic,
  TikTokAccountData,
  TikTokAccountDomain,
  TikTokAccountFactory,
  TikTokAccountId,
  TikTokAccountRepository,
} from '@toxictoast/tiktok-domain';
import { TIKTOK_SCOPES } from '../constants/index.js';
import type {
  TikTokAuthClient,
  TikTokAuthorization,
} from '../interfaces/index.js';

export class CompleteTikTokAuthorizationUseCase extends CompleteOAuthUseCase<
  TikTokAccountAnemic,
  TikTokAccountDomain,
  TikTokAccountData,
  TikTokAuthorization
> {
  constructor(
    factory: TikTokAccountFactory,
    private readonly accounts: TikTokAccountRepository,
    persistence: DomainPersistence,
    auth: TikTokAuthClient,
    tokens: OAuthTokenStore<TikTokAccountId>,
  ) {
    super(factory, accounts, persistence, auth, tokens, TIKTOK_SCOPES);
  }

  protected dataOf(authorization: TikTokAuthorization): TikTokAccountData {
    return {
      open_id: authorization.profile.open_id,
      username: authorization.profile.username,
      scopes: authorization.token.scopes,
    };
  }

  protected findExisting(
    data: TikTokAccountData,
  ): Promise<Nullable<TikTokAccountAnemic>> {
    return this.accounts.findByOpenId(data.open_id);
  }

  /** TikTok hat kein Push wie EventSub; die Zahlen holt der Cronjob */
  protected afterConnect(): Promise<void> {
    return Promise.resolve();
  }
}
