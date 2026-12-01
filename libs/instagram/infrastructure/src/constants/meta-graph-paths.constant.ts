export const META_GRAPH_PATHS = {
  LOGIN_DIALOG: 'dialog/oauth',
  ACCESS_TOKEN: 'oauth/access_token',
  PERMISSIONS: 'me/permissions',
  ACCOUNTS: 'me/accounts',
  /** an /{ig-user-id} und /{ig-media-id} angehängt */
  MEDIA: 'media',
  INSIGHTS: 'insights',
} as const;
