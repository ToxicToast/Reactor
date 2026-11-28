import { InMemoryOAuthTokenStore } from '@toxictoast/shared-application/testing';
import { NotFoundError } from '@toxictoast/shared-kernel';
import {
  FakeYouTubeAuthClient,
  youtubeChannelAnemic,
} from '@toxictoast/youtube-application/testing';
import type { YouTubeChannelId } from '@toxictoast/youtube-domain';
import { YouTubeConnection } from './youtube-connection.service.js';

const CHANNEL_ID = '0192f3a0-0000-7000-8000-000000000a01';
const NOW = new Date('2026-11-28T18:00:00Z');

describe('YouTubeConnection', () => {
  const token = new FakeYouTubeAuthClient().authorization.token;
  const channel = youtubeChannelAnemic(CHANNEL_ID);
  let tokens: InMemoryOAuthTokenStore<YouTubeChannelId>;
  let connection: YouTubeConnection;

  beforeEach(() => {
    tokens = new InMemoryOAuthTokenStore<YouTubeChannelId>();
    connection = new YouTubeConnection(
      { clientId: 'client', clientSecret: 'secret' },
      tokens,
      { now: () => NOW },
    );
  });

  it('fails without stored token', async () => {
    await expect(connection.use(channel)).rejects.toThrow(NotFoundError);
  });

  it('hands the stored token to the client', async () => {
    await tokens.save(channel.id, token);

    const client = await connection.use(channel);

    expect(client.credentials.access_token).toBe(token.access_token);
    expect(client.credentials.refresh_token).toBe(token.refresh_token);
  });

  it('stores a refreshed token and keeps the refresh token', async () => {
    await tokens.save(channel.id, token);
    const client = await connection.use(channel);

    client.emit('tokens', {
      access_token: 'neu',
      expiry_date: NOW.getTime() + 3600 * 1000,
    });
    await new Promise<void>((resolve) => {
      setImmediate(resolve);
    });

    expect(await tokens.find(channel.id)).toEqual({
      access_token: 'neu',
      refresh_token: token.refresh_token,
      scopes: token.scopes,
      expires_in: 3600,
      obtained_at: NOW,
    });
  });
});
