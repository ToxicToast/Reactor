import type { youtube_v3 } from '@googleapis/youtube';
import type { Nullable } from '@toxictoast/shared-types';
import type { YouTubeVideo } from '@toxictoast/youtube-application';
import { countOf } from './count-of.function.js';
import { durationSecondsOf } from './duration-seconds-of.function.js';

/** ohne ID oder Veröffentlichungsdatum ist es kein brauchbares Video; es gilt dann als nicht gefunden */
export const videoFromApi = (
  video: youtube_v3.Schema$Video,
): Nullable<YouTubeVideo> => {
  if (!video.id || !video.snippet?.publishedAt) {
    return null;
  }
  return {
    video_id: video.id,
    title: video.snippet.title ?? '',
    published_at: new Date(video.snippet.publishedAt),
    duration_seconds: durationSecondsOf(video.contentDetails?.duration),
    views: countOf(video.statistics?.viewCount),
    likes: countOf(video.statistics?.likeCount),
    comments: countOf(video.statistics?.commentCount),
  };
};
