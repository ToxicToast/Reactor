import { ADMIN_PATHS } from '../../admin/constants/index.js';
import type { OAuthPlatform } from '../../admin/interfaces/index.js';

export const INSTAGRAM_OAUTH_PLATFORM: OAuthPlatform = {
  label: 'instagram',
  cookie: 'azk_instagram_state',
  path: ADMIN_PATHS.INSTAGRAM,
  connectPath: ADMIN_PATHS.INSTAGRAM_CONNECT,
};
