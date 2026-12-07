import { CLIP_LIMITS } from '@toxictoast/publisher-domain';
import { TIME_MS, TIME_S } from '@toxictoast/shared-types';

export const CLIP_STORAGE = {
  /** ein Video bis 500 MB braucht länger als ein Bild */
  UPLOAD_URL_TTL_S: TIME_S.HOUR,
  /** so lange wie die Lease: so lange darf die Integration das Video holen */
  DOWNLOAD_URL_TTL_S: CLIP_LIMITS.LEASE_MS / TIME_MS.SECOND,
} as const;
