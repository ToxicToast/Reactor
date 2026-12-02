import { TIKTOK_INFRASTRUCTURE_MESSAGES } from '../constants/index.js';
import type { TikTokTokenResponse } from '../data/index.js';
import { TikTokApiError } from '../errors/index.js';

export const tiktokOAuthErrorOf = (
  status: number,
  body: TikTokTokenResponse,
): TikTokApiError => {
  return new TikTokApiError(
    status,
    body.error ?? null,
    body.log_id ?? null,
    body.error_description || TIKTOK_INFRASTRUCTURE_MESSAGES.UNKNOWN_ERROR,
  );
};
