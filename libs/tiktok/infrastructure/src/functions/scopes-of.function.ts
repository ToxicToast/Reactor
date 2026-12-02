import { TIKTOK_API } from '../constants/index.js';

/** "user.info.basic,video.list" → ['user.info.basic', 'video.list'] */
export const scopesOf = (scope: string | undefined): Array<string> => {
  return (scope ?? '')
    .split(TIKTOK_API.SCOPE_SEPARATOR)
    .map((entry) => {
      return entry.trim();
    })
    .filter((entry) => {
      return entry.length > 0;
    });
};
