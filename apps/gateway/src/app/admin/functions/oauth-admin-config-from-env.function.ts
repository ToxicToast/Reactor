import { requiredEnv } from '@toxictoast/shared-system';
import type { OAuthAdminConfig } from '../interfaces/index.js';

export const oauthAdminConfigFromEnv = (
  redirectUriEnv: string,
  source: NodeJS.ProcessEnv = process.env,
): OAuthAdminConfig => {
  return {
    redirectUri: requiredEnv(redirectUriEnv, source),
  };
};
