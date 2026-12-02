import {
  DisconnectOAuthUseCase,
  type DomainPersistence,
  type OAuthTokenStore,
} from '@toxictoast/shared-application';
import type {
  TikTokAccountAnemic,
  TikTokAccountDomain,
  TikTokAccountFactory,
  TikTokAccountId,
  TikTokAccountRepository,
} from '@toxictoast/tiktok-domain';
import { TIKTOK_NAMES } from '../constants/index.js';

export class DisconnectTikTokAccountUseCase extends DisconnectOAuthUseCase<
  TikTokAccountAnemic,
  TikTokAccountDomain
> {
  constructor(
    factory: TikTokAccountFactory,
    repository: TikTokAccountRepository,
    persistence: DomainPersistence,
    tokens: OAuthTokenStore<TikTokAccountId>,
  ) {
    super(TIKTOK_NAMES.ACCOUNT, factory, repository, persistence, tokens);
  }

  /** wie bei YouTube und Instagram: kein Revoke bei der Plattform */
  protected beforeTokenRemoval(): Promise<void> {
    return Promise.resolve();
  }
}
