import { ValidationError, type Clock } from '@toxictoast/shared-kernel';
import type {
  YouTubeAuthClient,
  YouTubeAuthorization,
} from '@toxictoast/youtube-application';
import type { Credentials } from 'google-auth-library';
import {
  GOOGLE_OAUTH,
  YOUTUBE_INFRASTRUCTURE_MESSAGES,
} from '../constants/index.js';
import { createYouTubeApi } from '../factories/index.js';
import { channelProfileFromApi, ownChannel } from '../functions/index.js';
import { GoogleCredentialsMapper } from '../mappers/index.js';
import type { YouTubeConnection } from './youtube-connection.service.js';

export class GoogleYouTubeAuthClient implements YouTubeAuthClient {
  private readonly mapper = new GoogleCredentialsMapper();

  constructor(
    private readonly connection: YouTubeConnection,
    private readonly clock: Clock,
  ) {}

  authorizationUrl(
    state: string,
    redirectUri: string,
    scopes: ReadonlyArray<string>,
  ): string {
    return this.connection.anonymous().generateAuthUrl({
      access_type: GOOGLE_OAUTH.ACCESS_TYPE,
      prompt: GOOGLE_OAUTH.PROMPT,
      scope: [...scopes],
      state,
      redirect_uri: redirectUri,
    });
  }

  async exchangeCode(
    code: string,
    redirectUri: string,
  ): Promise<YouTubeAuthorization> {
    const client = this.connection.anonymous();

    let credentials: Credentials;
    try {
      const response = await client.getToken({
        code,
        redirect_uri: redirectUri,
      });
      credentials = response.tokens;
    } catch {
      throw new ValidationError(YOUTUBE_INFRASTRUCTURE_MESSAGES.CODE_REJECTED);
    }

    client.setCredentials(credentials);
    const channel = await ownChannel(createYouTubeApi(client));

    return {
      profile: channelProfileFromApi(channel),
      token: this.mapper.toToken(credentials, this.clock.now()),
    };
  }
}
