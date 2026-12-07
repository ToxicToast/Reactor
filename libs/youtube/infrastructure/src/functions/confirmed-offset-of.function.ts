import type { Nullable } from '@toxictoast/shared-types';
import { YOUTUBE_UPLOAD } from '../constants/index.js';

/** "bytes=0-262143" → 262144; ohne Header hat Google noch nichts */
export const confirmedOffsetOf = (range: Nullable<string>): number => {
  const lastByte = range?.match(YOUTUBE_UPLOAD.CONFIRMED_RANGE)?.[1];
  return lastByte === undefined ? 0 : Number(lastByte) + 1;
};
