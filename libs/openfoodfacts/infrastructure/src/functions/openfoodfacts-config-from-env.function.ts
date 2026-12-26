import { requiredEnv } from '@toxictoast/shared-system';
import { OPENFOODFACTS_APP_ENV } from '../constants/index.js';
import type { OpenFoodFactsConfig } from '../interfaces/index.js';

export const openfoodfactsConfigFromEnv = (
  source: NodeJS.ProcessEnv = process.env,
): OpenFoodFactsConfig => {
  return {
    userAgent: requiredEnv(OPENFOODFACTS_APP_ENV.USER_AGENT, source),
  };
};
