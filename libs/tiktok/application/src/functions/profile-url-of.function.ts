import { TIKTOK_URLS } from '../constants/index.js';

export const profileUrlOf = (username: string): string => {
  return `${TIKTOK_URLS.PROFILE}${username}`;
};
