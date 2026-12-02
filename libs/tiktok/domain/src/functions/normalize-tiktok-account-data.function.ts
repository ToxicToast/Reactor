import {
  normalizeScopes,
  Result,
  ValidationError,
} from '@toxictoast/shared-kernel';
import { TIKTOK_ACCOUNT_VALIDATION_MESSAGES } from '../constants/index.js';
import type { TikTokAccountData } from '../data/index.js';

export const normalizeTikTokAccountData = (
  data: TikTokAccountData,
): Result<TikTokAccountData> => {
  const openId = data.open_id.trim();
  if (openId.length === 0) {
    return Result.fail(
      new ValidationError(TIKTOK_ACCOUNT_VALIDATION_MESSAGES.OPEN_ID_EMPTY),
    );
  }

  const username = data.username.trim();
  if (username.length === 0) {
    return Result.fail(
      new ValidationError(TIKTOK_ACCOUNT_VALIDATION_MESSAGES.USERNAME_EMPTY),
    );
  }

  return Result.ok({
    open_id: openId,
    username,
    scopes: normalizeScopes(data.scopes),
  });
};
