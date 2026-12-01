import type { TikTokVideo } from '@toxictoast/tiktok-application';
import type { TikTokApiVideo } from '../data/index.js';
import { videoFromApi } from './video-from-api.function.js';

export const videosFromApi = (
  videos: ReadonlyArray<TikTokApiVideo>,
): Array<TikTokVideo> => {
  const mapped: Array<TikTokVideo> = [];
  for (const video of videos) {
    const found = videoFromApi(video);
    if (found) {
      mapped.push(found);
    }
  }
  return mapped;
};
