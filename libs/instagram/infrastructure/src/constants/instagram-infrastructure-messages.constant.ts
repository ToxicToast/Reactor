export const INSTAGRAM_INFRASTRUCTURE_MESSAGES = {
  CODE_REJECTED: 'Meta rejected the authorization code',
  NO_ACCESS_TOKEN: 'Meta returned no access token',
  NO_PAGE_TOKEN: 'Meta returned no page access token',
  NO_PAGES: 'No Facebook page was granted; select the page in the dialog',
  NO_INSTAGRAM_PAGE:
    'None of the granted Facebook pages has an Instagram business account; found',
  MULTIPLE_INSTAGRAM_PAGES:
    'Grant only one Facebook page with an Instagram account; found',
  INSIGHTS_FAILED: 'Reading Instagram insights failed',
  UNKNOWN_ERROR: 'Meta returned an error without details',
} as const;
