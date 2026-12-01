import { ADMIN_PATHS } from '../../admin/constants/index.js';
import type { OAuthPlatform } from '../../admin/interfaces/index.js';

export const TWITCH_OAUTH_PLATFORM: OAuthPlatform = {
  label: 'twitch',
  cookie: 'azk_twitch_state',
  path: ADMIN_PATHS.TWITCH,
  connectPath: ADMIN_PATHS.TWITCH_CONNECT,
};
