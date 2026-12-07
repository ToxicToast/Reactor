import { TIME_MS } from '@toxictoast/shared-types';
import { Platforms } from './platforms.constant.js';

export const CLIP_POST_LINKS = {
  /** hier ist remote_id nicht die Post-ID; die kommt später über linkPost */
  DEFERRED_PLATFORMS: [Platforms.TIKTOK],
  /** so lange wird nach der Post-ID gefragt; ein nie geposteter Entwurf bleibt danach unverknüpft */
  WINDOW_MS: 7 * TIME_MS.DAY,
} as const;
