import {
  DisconnectOAuthUseCase,
  type DomainPersistence,
  type OAuthTokenStore,
} from '@toxictoast/shared-application';
import type {
  InstagramAccountAnemic,
  InstagramAccountDomain,
  InstagramAccountFactory,
  InstagramAccountId,
  InstagramAccountRepository,
} from '@toxictoast/instagram-domain';
import { INSTAGRAM_NAMES } from '../constants/index.js';

export class DisconnectInstagramAccountUseCase extends DisconnectOAuthUseCase<
  InstagramAccountAnemic,
  InstagramAccountDomain
> {
  constructor(
    factory: InstagramAccountFactory,
    repository: InstagramAccountRepository,
    persistence: DomainPersistence,
    tokens: OAuthTokenStore<InstagramAccountId>,
  ) {
    super(INSTAGRAM_NAMES.ACCOUNT, factory, repository, persistence, tokens);
  }

  /** bei Instagram gibt es nichts abzumelden */
  protected beforeTokenRemoval(): Promise<void> {
    return Promise.resolve();
  }
}
