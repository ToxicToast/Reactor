import { InMemoryOAuthTokenStore } from '@toxictoast/shared-application/testing';
import { YOUTUBE_SCOPES } from '@toxictoast/youtube-application';
import type { YouTubeChannelId } from '@toxictoast/youtube-domain';
import { GoogleYouTubeAuthClient } from './google-youtube-auth-client.service.js';
import { YouTubeConnection } from './youtube-connection.service.js';

describe('GoogleYouTubeAuthClient', () => {
  it('builds the google authorization url', () => {
    const clock = { now: () => new Date('2026-11-28T18:00:00Z') };
    const client = new GoogleYouTubeAuthClient(
      new YouTubeConnection(
        { clientId: 'client', clientSecret: 'secret' },
        new InMemoryOAuthTokenStore<YouTubeChannelId>(),
        clock,
      ),
      clock,
    );

    const url = new URL(
      client.authorizationUrl(
        'state-1',
        'http://localhost:4000/admin/youtube/callback',
        YOUTUBE_SCOPES,
      ),
    );

    expect(`${url.origin}${url.pathname}`).toBe(
      'https://accounts.google.com/o/oauth2/v2/auth',
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      access_type: 'offline',
      prompt: 'consent',
      scope: YOUTUBE_SCOPES.join(' '),
      state: 'state-1',
      redirect_uri: 'http://localhost:4000/admin/youtube/callback',
      response_type: 'code',
      client_id: 'client',
    });
  });
});
