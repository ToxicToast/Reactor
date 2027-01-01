import { AUTH_ENV } from '../constants/index';
import type { AuthConfig } from '../data/index';

/** Rücksprung immer auf die Startseite der App, egal unter welcher Adresse sie läuft */
export const authConfigFromEnv = (): AuthConfig => {
  return {
    authority: AUTH_ENV.AUTHORITY,
    clientId: AUTH_ENV.CLIENT_ID,
    redirectUri: `${window.location.origin}/`,
  };
};
