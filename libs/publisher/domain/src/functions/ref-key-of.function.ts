import type { PostRef } from '../interfaces/index.js';

/** PostRef und AccountRef haben dieselbe Form; der Schlüssel gilt für beide */
export const refKeyOf = (ref: PostRef): string => {
  return `${ref.platform}:${ref.remote_id}`;
};
