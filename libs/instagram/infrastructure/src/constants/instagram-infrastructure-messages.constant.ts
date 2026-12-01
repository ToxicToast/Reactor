export const INSTAGRAM_INFRASTRUCTURE_MESSAGES = {
  CODE_REJECTED: 'Meta rejected the authorization code',
  NO_ACCESS_TOKEN: 'Meta returned no access token',
  NO_INSTAGRAM_PAGE:
    'None of the granted Facebook pages has an Instagram business account',
  MULTIPLE_INSTAGRAM_PAGES:
    'Grant only one Facebook page with an Instagram account; found',
  INSIGHTS_FAILED: 'Reading Instagram insights failed',
  UNKNOWN_ERROR: 'Meta returned an error without details',
} as const;
