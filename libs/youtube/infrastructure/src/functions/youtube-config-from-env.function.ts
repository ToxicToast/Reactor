import { requiredEnv } from '@toxictoast/shared-system';
import { YOUTUBE_APP_ENV } from '../constants/index.js';
import type { YouTubeConfig } from '../interfaces/index.js';

export const youtubeConfigFromEnv = (
  source: NodeJS.ProcessEnv = process.env,
): YouTubeConfig => {
  return {
    clientId: requiredEnv(YOUTUBE_APP_ENV.CLIENT_ID, source),
    clientSecret: requiredEnv(YOUTUBE_APP_ENV.CLIENT_SECRET, source),
  };
};
