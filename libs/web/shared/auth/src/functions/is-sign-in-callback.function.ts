import { AUTH_DEFAULTS } from '../constants/index';

/** true, wenn Keycloak gerade mit code und state zurückgeleitet hat */
export const isSignInCallback = (search: string): boolean => {
  const params = new URLSearchParams(search);
  return AUTH_DEFAULTS.CALLBACK_PARAMS.every((name) => {
    return params.has(name);
  });
};
