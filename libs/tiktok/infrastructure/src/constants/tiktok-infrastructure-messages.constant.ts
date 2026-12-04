export const TIKTOK_INFRASTRUCTURE_MESSAGES = {
  CODE_REJECTED: 'TikTok rejected the authorization code',
  REFRESH_REJECTED:
    'TikTok rejected the refresh token; connect the account again',
  NO_ACCESS_TOKEN: 'TikTok returned no access token',
  UNKNOWN_ERROR: 'TikTok returned an error without details',
  NO_UPLOAD_URL: 'TikTok returned no upload url',
  CHUNK_REJECTED: 'TikTok rejected the upload of bytes',
  UPLOAD_INCOMPLETE: 'TikTok still expected bytes after the last chunk',
  PROCESSING_TIMEOUT: 'TikTok was still processing the draft after',
  NETWORK: 'Network error while talking to TikTok',
} as const;
