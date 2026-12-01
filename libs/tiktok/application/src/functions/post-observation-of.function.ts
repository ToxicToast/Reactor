import {
  SocialPlatforms,
  type SocialPostObservation,
} from '@toxictoast/shared-social';
import type { TikTokAccountAnemic } from '@toxictoast/tiktok-domain';
import type { TikTokVideo } from '../interfaces/index.js';

/** die Display API kennt nur Aufrufe, Likes, Kommentare und Shares; der Rest bleibt null */
export const postObservationOf = (
  account: TikTokAccountAnemic,
  video: TikTokVideo,
): SocialPostObservation => {
  return {
    platform: SocialPlatforms.TIKTOK,
    remote_id: video.video_id,
    account_remote_id: account.open_id,
    url: video.share_url,
    title: video.caption,
    published_at: video.published_at,
    duration_seconds: video.duration_seconds,
    metrics: {
      views: video.views,
      likes: video.likes,
      comments: video.comments,
      shares: video.shares,
      saves: null,
      reach: null,
      avg_watch_time_ms: null,
      total_watch_time_ms: null,
      avg_view_percentage: null,
      followers_gained: null,
    },
  };
};
