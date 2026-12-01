import { InMemoryConnectedAccountRepository } from '@toxictoast/shared-application/testing';
import type { Nullable } from '@toxictoast/shared-types';
import type {
  YouTubeChannelAnemic,
  YouTubeChannelRepository,
} from '@toxictoast/youtube-domain';

export class InMemoryYouTubeChannelRepository
  extends InMemoryConnectedAccountRepository<YouTubeChannelAnemic>
  implements YouTubeChannelRepository
{
  async findByYouTubeId(
    youtubeId: string,
  ): Promise<Nullable<YouTubeChannelAnemic>> {
    return this.findOne((channel) => {
      return channel.youtube_id === youtubeId;
    });
  }
}
