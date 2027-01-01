import { AUTH_DEFAULTS } from '../constants/index';

/** nur Pfade innerhalb der App; alles andere führt auf die Startseite */
export const returnToOf = (state: unknown): string => {
  if (typeof state !== 'object' || state === null || !('returnTo' in state)) {
    return AUTH_DEFAULTS.HOME_PATH;
  }
  const returnTo = state.returnTo;
  if (
    typeof returnTo !== 'string' ||
    !returnTo.startsWith('/') ||
    returnTo.startsWith('//')
  ) {
    return AUTH_DEFAULTS.HOME_PATH;
  }
  return returnTo;
};
