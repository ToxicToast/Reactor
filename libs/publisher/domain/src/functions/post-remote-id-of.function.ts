import type { Nullable } from '@toxictoast/shared-types';
import { CLIP_POST_LINKS } from '../constants/index.js';
import type { Platform } from '../types/index.js';

/** bei den meisten Plattformen ist die gemeldete ID schon die Post-ID */
export const postRemoteIdOf = (
  platform: Platform,
  remoteId: string,
): Nullable<string> => {
  if (
    (CLIP_POST_LINKS.DEFERRED_PLATFORMS as ReadonlyArray<Platform>).includes(
      platform,
    )
  ) {
    return null;
  }
  return remoteId;
};
