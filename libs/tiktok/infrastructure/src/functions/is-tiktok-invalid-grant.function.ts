import { TIKTOK_OAUTH_ERRORS } from '../constants/index.js';
import { TikTokApiError } from '../errors/index.js';

/** Refresh-Token abgelaufen oder widerrufen; nur ein neuer Connect hilft */
export const isTikTokInvalidGrant = (error: unknown): boolean => {
  return (
    error instanceof TikTokApiError &&
    error.code === TIKTOK_OAUTH_ERRORS.INVALID_GRANT
  );
};
