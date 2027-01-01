export const AUTH_DEFAULTS = {
  RESPONSE_TYPE: 'code',
  SCOPE: 'openid',
  /** Keycloak hängt beide an die Rücksprung-URL */
  CALLBACK_PARAMS: ['code', 'state'],
  HOME_PATH: '/',
  SLICE_NAME: 'auth',
} as const;
