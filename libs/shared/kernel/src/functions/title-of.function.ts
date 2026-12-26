import { Result } from '../classes/index.js';
import { TITLED } from '../constants/index.js';
import { ValidationError } from '../errors/index.js';

/** getrimmt, nicht leer, höchstens TITLE_MAX Zeichen */
export const titleOf = (title: string): Result<string> => {
  const trimmed = title.trim();
  if (trimmed.length === 0 || trimmed.length > TITLED.TITLE_MAX) {
    return Result.fail(new ValidationError(TITLED.MESSAGES.TITLE));
  }
  return Result.ok(trimmed);
};
