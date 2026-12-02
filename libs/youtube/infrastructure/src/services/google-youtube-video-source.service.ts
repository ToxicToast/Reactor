import { chunksOf } from '@toxictoast/shared-kernel';
import type {
  YouTubeVideo,
  YouTubeVideoSource,
} from '@toxictoast/youtube-application';
import type { YouTubeChannelAnemic } from '@toxictoast/youtube-domain';
import { YOUTUBE_API } from '../constants/index.js';
import { createYouTubeApi } from '../factories/index.js';
import {
  ownChannel,
  uploadsPlaylistOf,
  videoFromApi,
} from '../functions/index.js';
import type { YouTubeConnection } from './youtube-connection.service.js';

export class GoogleYouTubeVideoSource implements YouTubeVideoSource {
  constructor(private readonly connection: YouTubeConnection) {}

  async listUploadIds(channel: YouTubeChannelAnemic): Promise<Array<string>> {
    const api = createYouTubeApi(await this.connection.use(channel));
    const playlistId = uploadsPlaylistOf(await ownChannel(api));

    const ids: Array<string> = [];
    let pageToken: string | undefined;
    do {
      const { data } = await api.playlistItems.list({
        playlistId,
        part: [...YOUTUBE_API.PLAYLIST_ITEM_PARTS],
        maxResults: YOUTUBE_API.PAGE_SIZE,
        pageToken,
      });
      for (const item of data.items ?? []) {
        const videoId = item.contentDetails?.videoId;
        if (videoId) {
          ids.push(videoId);
        }
      }
      pageToken = data.nextPageToken ?? undefined;
    } while (pageToken);

    return ids;
  }

  async videos(
    channel: YouTubeChannelAnemic,
    ids: ReadonlyArray<string>,
  ): Promise<Array<YouTubeVideo>> {
    if (ids.length === 0) {
      return [];
    }

    const api = createYouTubeApi(await this.connection.use(channel));
    const videos: Array<YouTubeVideo> = [];
    for (const batch of chunksOf(ids, YOUTUBE_API.IDS_PER_REQUEST)) {
      const { data } = await api.videos.list({
        id: batch,
        part: [...YOUTUBE_API.VIDEO_PARTS],
        maxResults: YOUTUBE_API.IDS_PER_REQUEST,
      });
      for (const item of data.items ?? []) {
        const video = videoFromApi(item);
        if (video) {
          videos.push(video);
        }
      }
    }
    return videos;
  }
}
