import type { Dispatch } from '@reduxjs/toolkit';
import { authUserOf, isSignInCallback } from '../functions/index';
import type { AuthClient } from '../services/index';
import { signedIn, signedOut } from './auth.slice';

/** einmal beim Start: Rücksprung von Keycloak abschließen oder vorhandene Anmeldung übernehmen */
export const bootstrapAuth = async (
  client: AuthClient,
  dispatch: Dispatch,
): Promise<void> => {
  client.onUserLoaded((user) => {
    dispatch(signedIn(authUserOf(user)));
  });
  client.onSignedOut(() => {
    dispatch(signedOut());
  });

  const user = isSignInCallback(window.location.search)
    ? await client.completeSignIn()
    : await client.currentUser();
  if (user && !user.expired) {
    dispatch(signedIn(authUserOf(user)));
    return;
  }
  dispatch(signedOut());
};
