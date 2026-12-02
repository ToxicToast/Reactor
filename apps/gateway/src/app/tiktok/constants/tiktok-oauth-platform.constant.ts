import { ADMIN_PATHS } from '../../admin/constants/index.js';
import type { OAuthPlatform } from '../../admin/interfaces/index.js';

export const TIKTOK_OAUTH_PLATFORM: OAuthPlatform = {
  label: 'tiktok',
  cookie: 'azk_tiktok_state',
  path: ADMIN_PATHS.TIKTOK,
  connectPath: ADMIN_PATHS.TIKTOK_CONNECT,
};
