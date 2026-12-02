import { INSTAGRAM_URLS } from '../constants/index.js';

export const profileUrlOf = (username: string): string => {
  return `${INSTAGRAM_URLS.PROFILE}${username}`;
};
