import type {
  OAuthToken,
  OAuthTokenStore,
} from '@toxictoast/shared-application';
import { NotFoundError, type Clock } from '@toxictoast/shared-kernel';
import type {
  YouTubeChannelAnemic,
  YouTubeChannelId,
} from '@toxictoast/youtube-domain';
import { OAuth2Client, type Credentials } from 'google-auth-library';
import {
  YOUTUBE_INFRASTRUCTURE_MESSAGES,
  YOUTUBE_INFRASTRUCTURE_NAMES,
} from '../constants/index.js';
import type { YouTubeConfig } from '../interfaces/index.js';
import { GoogleCredentialsMapper } from '../mappers/index.js';
import type { YouTubeErrorHandler } from '../types/index.js';

export class YouTubeConnection {
  private readonly mapper = new GoogleCredentialsMapper();

  constructor(
    private readonly config: YouTubeConfig,
    private readonly tokens: OAuthTokenStore<YouTubeChannelId>,
    private readonly clock: Clock,
    private readonly onError: YouTubeErrorHandler = () => undefined,
  ) {}

  /** ohne Token: für die Login-URL und den Code-Tausch */
  anonymous(): OAuth2Client {
    return new OAuth2Client({
      clientId: this.config.clientId,
      clientSecret: this.config.clientSecret,
    });
  }

  /**
   * Für jeden Aufruf neu aus dem Store. Ist der Access-Token abgelaufen, holt
   * der Client selbst einen neuen; das tokens-Event legt ihn wieder ab.
   */
  async use(channel: YouTubeChannelAnemic): Promise<OAuth2Client> {
    const token = await this.tokens.find(channel.id);
    if (!token) {
      throw new NotFoundError(
        YOUTUBE_INFRASTRUCTURE_NAMES.TOKEN,
        channel.youtube_id,
      );
    }

    const client = this.anonymous();
    client.setCredentials(this.mapper.toCredentials(token));
    client.on('tokens', (credentials) => {
      this.persist(channel, credentials, token).catch((error: unknown) => {
        this.onError(
          error,
          `${YOUTUBE_INFRASTRUCTURE_MESSAGES.REFRESH_NOT_STORED} (${channel.youtube_id})`,
        );
      });
    });
    return client;
  }

  private async persist(
    channel: YouTubeChannelAnemic,
    credentials: Credentials,
    previous: OAuthToken,
  ): Promise<void> {
    await this.tokens.save(
      channel.id,
      this.mapper.toToken(credentials, this.clock.now(), previous),
    );
  }
}
