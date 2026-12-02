import type { Nullable } from '@toxictoast/shared-types';
import { TIKTOK_INFRASTRUCTURE_MESSAGES } from '../constants/index.js';
import type { TikTokErrorBody } from '../data/index.js';
import { TikTokApiError } from '../errors/index.js';

export const tiktokApiErrorOf = (
  status: number,
  error: Nullable<TikTokErrorBody>,
): TikTokApiError => {
  return new TikTokApiError(
    status,
    error?.code ?? null,
    error?.log_id ?? null,
    error?.message || TIKTOK_INFRASTRUCTURE_MESSAGES.UNKNOWN_ERROR,
  );
};
