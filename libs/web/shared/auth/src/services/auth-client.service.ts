import type { Nullable } from '@toxictoast/shared-types';
import { UserManager, WebStorageStateStore, type User } from 'oidc-client-ts';
import { AUTH_DEFAULTS } from '../constants/index';
import type { AuthConfig } from '../data/index';
import { returnToOf } from '../functions/index';

/** Login per Authorization Code Flow mit PKCE; Tokens im sessionStorage, Erneuerung über das Refresh-Token */
export class AuthClient {
  private readonly manager: UserManager;

  constructor(config: AuthConfig) {
    this.manager = new UserManager({
      authority: config.authority,
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      post_logout_redirect_uri: config.redirectUri,
      response_type: AUTH_DEFAULTS.RESPONSE_TYPE,
      scope: AUTH_DEFAULTS.SCOPE,
      automaticSilentRenew: true,
      userStore: new WebStorageStateStore({ store: window.sessionStorage }),
    });
  }

  signIn(returnTo: string): Promise<void> {
    return this.manager.signinRedirect({ state: { returnTo } });
  }

  /** tauscht den Code gegen Tokens und räumt code/state aus der Adresse */
  async completeSignIn(): Promise<User> {
    const user = await this.manager.signinRedirectCallback();
    window.history.replaceState(null, '', returnToOf(user.state));
    return user;
  }

  currentUser(): Promise<Nullable<User>> {
    return this.manager.getUser();
  }

  signOut(): Promise<void> {
    return this.manager.signoutRedirect();
  }

  onUserLoaded(listener: (user: User) => void): void {
    this.manager.events.addUserLoaded(listener);
  }

  onSignedOut(listener: () => void): void {
    this.manager.events.addUserUnloaded(listener);
    this.manager.events.addSilentRenewError(listener);
  }
}
