import { requiredEnv } from '@toxictoast/shared-system';
import { YOUTUBE_ADMIN_ENV } from '../constants/index.js';
import type { YouTubeAdminConfig } from '../interfaces/index.js';

export const youtubeAdminConfigFromEnv = (
  source: NodeJS.ProcessEnv = process.env,
): YouTubeAdminConfig => {
  return {
    redirectUri: requiredEnv(YOUTUBE_ADMIN_ENV.REDIRECT_URI, source),
  };
};
