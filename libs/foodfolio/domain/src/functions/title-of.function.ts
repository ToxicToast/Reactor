import { Result, ValidationError } from '@toxictoast/shared-kernel';
import { TITLED_LIMITS, TITLED_MESSAGES } from '../constants/index.js';

/** getrimmt, nicht leer, höchstens TITLE_MAX Zeichen */
export const titleOf = (title: string): Result<string> => {
  const trimmed = title.trim();
  if (trimmed.length === 0 || trimmed.length > TITLED_LIMITS.TITLE_MAX) {
    return Result.fail(new ValidationError(TITLED_MESSAGES.TITLE));
  }
  return Result.ok(trimmed);
};
