import type { Mapper } from '@toxictoast/shared-persistence';
import type {
  YouTubeChannelAnemic,
  YouTubeChannelId,
} from '@toxictoast/youtube-domain';
import type { YouTubeChannelRow } from '../interfaces/index.js';

export class YouTubeChannelMapper implements Mapper<
  YouTubeChannelAnemic,
  YouTubeChannelRow
> {
  toAnemic(row: YouTubeChannelRow): YouTubeChannelAnemic {
    return {
      id: row.id as YouTubeChannelId,
      youtube_id: row.youtube_id,
      handle: row.handle,
      title: row.title,
      scopes: [...row.scopes],
      connected: row.connected,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
    };
  }

  toRow(anemic: YouTubeChannelAnemic): YouTubeChannelRow {
    return {
      id: anemic.id,
      youtube_id: anemic.youtube_id,
      handle: anemic.handle,
      title: anemic.title,
      scopes: [...anemic.scopes],
      connected: anemic.connected,
      created_at: anemic.created_at,
      updated_at: anemic.updated_at,
      deleted_at: anemic.deleted_at,
    };
  }
}
