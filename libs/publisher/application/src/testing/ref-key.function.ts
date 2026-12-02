import { refKeyOf, type PostRef } from '@toxictoast/publisher-domain';

/** für die In-Memory-Ablagen; derselbe Schlüssel wie im Report */
export const refKey = (ref: PostRef): string => {
  return refKeyOf(ref);
};
