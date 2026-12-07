export const META_GRAPH_PATHS = {
  LOGIN_DIALOG: 'dialog/oauth',
  ACCESS_TOKEN: 'oauth/access_token',
  PERMISSIONS: 'me/permissions',
  /** Seiten mit direkter Rolle */
  ACCOUNTS: 'me/accounts',
  BUSINESSES: 'me/businesses',
  /** an /{business-id} angehängt: Seiten, die dem Portfolio gehören */
  OWNED_PAGES: 'owned_pages',
  /** an /{ig-user-id} und /{ig-media-id} angehängt; POST legt einen Container an */
  MEDIA: 'media',
  INSIGHTS: 'insights',
  /** an /{ig-user-id} angehängt: veröffentlicht einen fertigen Container */
  MEDIA_PUBLISH: 'media_publish',
} as const;
