import { requiredEnv } from '@toxictoast/shared-system';
import { TIKTOK_APP_ENV } from '../constants/index.js';
import type { TikTokConfig } from '../interfaces/index.js';

export const tiktokConfigFromEnv = (
  source: NodeJS.ProcessEnv = process.env,
): TikTokConfig => {
  return {
    clientKey: requiredEnv(TIKTOK_APP_ENV.CLIENT_KEY, source),
    clientSecret: requiredEnv(TIKTOK_APP_ENV.CLIENT_SECRET, source),
  };
};
