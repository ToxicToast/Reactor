import { META_TIMESTAMP_OFFSET_PATTERN } from '../constants/index.js';

/** 2019-09-26T22:36:43+0000 → 2019-09-26T22:36:43+00:00 */
export const metaDateOf = (timestamp: string): Date => {
  return new Date(timestamp.replace(META_TIMESTAMP_OFFSET_PATTERN, '$1:$2'));
};
