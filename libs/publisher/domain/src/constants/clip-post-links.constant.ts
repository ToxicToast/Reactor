import { Platforms } from './platforms.constant.js';

export const CLIP_POST_LINKS = {
  /** hier ist remote_id nicht die Post-ID; die kommt später über linkPost */
  DEFERRED_PLATFORMS: [Platforms.TIKTOK],
} as const;
