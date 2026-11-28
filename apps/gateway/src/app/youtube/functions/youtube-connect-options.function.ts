import { ADMIN_PATHS } from '../../admin/constants/index.js';
import type { OAuthConnectOptions } from '../../admin/interfaces/index.js';
import { YOUTUBE_CONNECT, YOUTUBE_COOKIES } from '../constants/index.js';
import type { YouTubeAdminConfig } from '../interfaces/index.js';

export const youtubeConnectOptions = (
  config: YouTubeAdminConfig,
): OAuthConnectOptions => {
  return {
    label: YOUTUBE_CONNECT.LABEL,
    cookie: YOUTUBE_COOKIES.STATE,
    path: ADMIN_PATHS.YOUTUBE,
    connectPath: ADMIN_PATHS.YOUTUBE_CONNECT,
    redirectUri: config.redirectUri,
  };
};
