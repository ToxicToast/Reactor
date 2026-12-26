import type { Nullable } from '@toxictoast/shared-types';
import { trimmedTextOf } from './trimmed-text-of.function.js';

/** eine endliche Zahl, auch aus Text wie "1500"; alles andere wird null */
export const finiteNumberOf = (value: unknown): Nullable<number> => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  const text = trimmedTextOf(value);
  if (text === null) {
    return null;
  }
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
};
