import type {
  YouTubeChannelProfile,
  YouTubeChannelSource,
} from '@toxictoast/youtube-application';
import type { YouTubeChannelAnemic } from '@toxictoast/youtube-domain';
import { createYouTubeApi } from '../factories/index.js';
import { channelProfileFromApi, ownChannel } from '../functions/index.js';
import type { YouTubeConnection } from './youtube-connection.service.js';

export class GoogleYouTubeChannelSource implements YouTubeChannelSource {
  constructor(private readonly connection: YouTubeConnection) {}

  async profile(channel: YouTubeChannelAnemic): Promise<YouTubeChannelProfile> {
    const api = createYouTubeApi(await this.connection.use(channel));
    return channelProfileFromApi(await ownChannel(api));
  }
}
