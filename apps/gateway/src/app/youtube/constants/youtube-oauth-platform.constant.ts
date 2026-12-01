import { ADMIN_PATHS } from '../../admin/constants/index.js';
import type { OAuthPlatform } from '../../admin/interfaces/index.js';

export const YOUTUBE_OAUTH_PLATFORM: OAuthPlatform = {
  label: 'youtube',
  cookie: 'azk_youtube_state',
  path: ADMIN_PATHS.YOUTUBE,
  connectPath: ADMIN_PATHS.YOUTUBE_CONNECT,
};
