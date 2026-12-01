import type { TikTokVideo } from '@toxictoast/tiktok-application';
import { TIME_MS, type Nullable } from '@toxictoast/shared-types';
import type { TikTokApiVideo } from '../data/index.js';

/** ohne ID, Link oder Zeitpunkt ist es kein brauchbares Video; es gilt dann als nicht gefunden */
export const videoFromApi = (video: TikTokApiVideo): Nullable<TikTokVideo> => {
  if (!video.id || !video.share_url || video.create_time === undefined) {
    return null;
  }
  return {
    video_id: video.id,
    caption: video.title?.trim() || video.video_description?.trim() || null,
    share_url: video.share_url,
    published_at: new Date(video.create_time * TIME_MS.SECOND),
    duration_seconds: video.duration ?? null,
    views: video.view_count ?? null,
    likes: video.like_count ?? null,
    comments: video.comment_count ?? null,
    shares: video.share_count ?? null,
  };
};
