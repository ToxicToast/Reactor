import { Result, ValidationError } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import {
  ITEM_DETAIL_LIMITS,
  ITEM_DETAIL_MESSAGES,
} from '../constants/index.js';

/** getrimmt, leer wird null */
export const artNoOf = (artNo: Nullable<string>): Result<Nullable<string>> => {
  const trimmed = artNo?.trim() || null;
  if (trimmed !== null && trimmed.length > ITEM_DETAIL_LIMITS.ART_NO_MAX) {
    return Result.fail(new ValidationError(ITEM_DETAIL_MESSAGES.ART_NO));
  }
  return Result.ok(trimmed);
};
