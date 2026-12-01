import type { InstagramAccountAnemic } from '@toxictoast/instagram-domain';
import {
  SocialPlatforms,
  type SocialPostObservation,
} from '@toxictoast/shared-social';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  InstagramMedia,
  InstagramMediaInsights,
} from '../interfaces/index.js';

/** Likes und Kommentare aus den Feldern des Beitrags, der Rest aus den Insights. Die Caption wird zum Titel, gekürzt wird im publisher-service. */
export const postObservationOf = (
  account: InstagramAccountAnemic,
  media: InstagramMedia,
  insights: Nullable<InstagramMediaInsights>,
): SocialPostObservation => {
  return {
    platform: SocialPlatforms.INSTAGRAM,
    remote_id: media.media_id,
    account_remote_id: account.instagram_id,
    url: media.permalink,
    title: media.caption,
    published_at: media.published_at,
    duration_seconds: null,
    metrics: {
      views: insights?.views ?? null,
      likes: media.likes,
      comments: media.comments,
      shares: insights?.shares ?? null,
      saves: insights?.saves ?? null,
      reach: insights?.reach ?? null,
      avg_watch_time_ms: insights?.avg_watch_time_ms ?? null,
      total_watch_time_ms: insights?.total_watch_time_ms ?? null,
      avg_view_percentage: null,
      followers_gained: insights?.followers_gained ?? null,
    },
  };
};
