import type {
  OAuthAdminConfig,
  OAuthConnectOptions,
  OAuthPlatform,
} from '../interfaces/index.js';

export const oauthConnectOptions = (
  platform: OAuthPlatform,
  config: OAuthAdminConfig,
): OAuthConnectOptions => {
  return { ...platform, redirectUri: config.redirectUri };
};
