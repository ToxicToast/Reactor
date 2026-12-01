import { requiredEnv } from '@toxictoast/shared-system';
import { INSTAGRAM_APP_ENV } from '../constants/index.js';
import type { InstagramConfig } from '../interfaces/index.js';

export const instagramConfigFromEnv = (
  source: NodeJS.ProcessEnv = process.env,
): InstagramConfig => {
  return {
    clientId: requiredEnv(INSTAGRAM_APP_ENV.CLIENT_ID, source),
    clientSecret: requiredEnv(INSTAGRAM_APP_ENV.CLIENT_SECRET, source),
  };
};
