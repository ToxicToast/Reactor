import { YouTubePrivacies } from '../constants/index.js';
import type { YouTubePrivacy } from '../types/index.js';

export const isYouTubePrivacy = (value: string): value is YouTubePrivacy => {
  return (Object.values(YouTubePrivacies) as ReadonlyArray<string>).includes(
    value,
  );
};
