import { requiredEnv } from '@toxictoast/shared-system';
import { BRING_APP_ENV } from '../constants/index.js';
import type { BringConfig } from '../interfaces/index.js';

export const bringConfigFromEnv = (
  source: NodeJS.ProcessEnv = process.env,
): BringConfig => {
  return {
    email: requiredEnv(BRING_APP_ENV.EMAIL, source),
    password: requiredEnv(BRING_APP_ENV.PASSWORD, source),
    listUuid: requiredEnv(BRING_APP_ENV.LIST_UUID, source),
  };
};
