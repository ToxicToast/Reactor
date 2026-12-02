import type { YouTubeChannel } from '@toxictoast/contracts-grpc';
import { toIso } from '@toxictoast/shared-grpc';
import type { YouTubeChannelAnemic } from '@toxictoast/youtube-domain';

export class YouTubeChannelGrpcMapper {
  toProto(anemic: YouTubeChannelAnemic): YouTubeChannel {
    return {
      id: anemic.id,
      youtube_id: anemic.youtube_id,
      handle: anemic.handle ?? undefined,
      title: anemic.title,
      scopes: [...anemic.scopes],
      connected: anemic.connected,
      created_at: anemic.created_at.toISOString(),
      updated_at: toIso(anemic.updated_at),
    };
  }
}
