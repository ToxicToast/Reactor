import {
  normalizeScopes,
  Result,
  ValidationError,
} from '@toxictoast/shared-kernel';
import { INSTAGRAM_ACCOUNT_PATTERNS } from '../constants/index.js';
import type { InstagramAccountData } from '../data/index.js';

export const normalizeInstagramAccountData = (
  data: InstagramAccountData,
): Result<InstagramAccountData> => {
  const instagramId = data.instagram_id.trim();
  if (!INSTAGRAM_ACCOUNT_PATTERNS.NUMERIC_ID.test(instagramId)) {
    return Result.fail(
      new ValidationError(`Invalid instagram account id ${data.instagram_id}`),
    );
  }

  const pageId = data.page_id.trim();
  if (!INSTAGRAM_ACCOUNT_PATTERNS.NUMERIC_ID.test(pageId)) {
    return Result.fail(
      new ValidationError(`Invalid facebook page id ${data.page_id}`),
    );
  }

  const username = data.username.trim();
  if (username.length === 0) {
    return Result.fail(new ValidationError('Username must not be empty'));
  }

  return Result.ok({
    instagram_id: instagramId,
    username,
    page_id: pageId,
    scopes: normalizeScopes(data.scopes),
  });
};
