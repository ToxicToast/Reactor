import { chunksOf } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  TikTokVideo,
  TikTokVideoSource,
} from '@toxictoast/tiktok-application';
import type { TikTokAccountAnemic } from '@toxictoast/tiktok-domain';
import {
  TIKTOK_API,
  TIKTOK_API_FIELDS,
  TIKTOK_API_PATHS,
} from '../constants/index.js';
import type {
  TikTokVideoList,
  TikTokVideoListRequest,
  TikTokVideoQuery,
  TikTokVideoQueryRequest,
} from '../data/index.js';
import { videosFromApi } from '../functions/index.js';
import type { TikTokApiClient } from './tiktok-api-client.service.js';
import type { TikTokConnection } from './tiktok-connection.service.js';

export class TikTokApiVideoSource implements TikTokVideoSource {
  constructor(
    private readonly connection: TikTokConnection,
    private readonly api: TikTokApiClient,
  ) {}

  /** nur öffentliche Videos; geblättert wird über den Zeitstempel in cursor */
  async listVideos(account: TikTokAccountAnemic): Promise<Array<TikTokVideo>> {
    const token = await this.connection.accessToken(account);
    const videos: Array<TikTokVideo> = [];
    let cursor: Nullable<number> = null;
    let hasMore = true;
    while (hasMore) {
      const request: TikTokVideoListRequest =
        cursor === null
          ? { max_count: TIKTOK_API.MAX_VIDEOS_PER_REQUEST }
          : { max_count: TIKTOK_API.MAX_VIDEOS_PER_REQUEST, cursor };
      const page = await this.api.post<TikTokVideoList>(
        TIKTOK_API_PATHS.VIDEO_LIST,
        TIKTOK_API_FIELDS.VIDEO,
        request,
        token,
      );
      videos.push(...videosFromApi(page.videos ?? []));
      /** ohne neuen cursor würde dieselbe Seite endlos wiederkommen */
      hasMore =
        page.has_more === true &&
        page.cursor !== undefined &&
        page.cursor !== cursor;
      cursor = page.cursor ?? null;
    }
    return videos;
  }

  async videos(
    account: TikTokAccountAnemic,
    ids: ReadonlyArray<string>,
  ): Promise<Array<TikTokVideo>> {
    const token = await this.connection.accessToken(account);
    const videos: Array<TikTokVideo> = [];
    for (const chunk of chunksOf(ids, TIKTOK_API.MAX_VIDEOS_PER_REQUEST)) {
      const request: TikTokVideoQueryRequest = {
        filters: { video_ids: chunk },
      };
      const result = await this.api.post<TikTokVideoQuery>(
        TIKTOK_API_PATHS.VIDEO_QUERY,
        TIKTOK_API_FIELDS.VIDEO,
        request,
        token,
      );
      videos.push(...videosFromApi(result.videos ?? []));
    }
    return videos;
  }
}
