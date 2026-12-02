import type { youtube_v3 } from '@googleapis/youtube';
import type { YouTubeChannelProfile } from '@toxictoast/youtube-application';
import { countOf } from './count-of.function.js';

/** leere ID oder leeren Titel weist die Domain ab, nicht der Mapper */
export const channelProfileFromApi = (
  channel: youtube_v3.Schema$Channel,
): YouTubeChannelProfile => {
  const statistics = channel.statistics;
  return {
    youtube_id: channel.id ?? '',
    handle: channel.snippet?.customUrl ?? null,
    title: channel.snippet?.title ?? '',
    subscribers:
      statistics?.hiddenSubscriberCount === true
        ? null
        : countOf(statistics?.subscriberCount),
    video_count: countOf(statistics?.videoCount),
  };
};
