import { FakeYouTubeAuthClient } from '@toxictoast/youtube-application/testing';
import { GoogleCredentialsMapper } from './google-credentials.mapper.js';

const NOW = new Date('2026-11-28T18:00:00Z');

describe('GoogleCredentialsMapper', () => {
  const mapper = new GoogleCredentialsMapper();
  const token = new FakeYouTubeAuthClient().authorization.token;

  it('turns the stored token into credentials', () => {
    expect(mapper.toCredentials(token)).toEqual({
      access_token: token.access_token,
      refresh_token: token.refresh_token,
      expiry_date: token.obtained_at.getTime() + 3599 * 1000,
      scope: token.scopes.join(' '),
    });
  });

  it('turns credentials into a token', () => {
    expect(
      mapper.toToken(
        {
          access_token: 'access',
          refresh_token: 'refresh',
          expiry_date: NOW.getTime() + 3600 * 1000,
          scope: 'b a',
        },
        NOW,
      ),
    ).toEqual({
      access_token: 'access',
      refresh_token: 'refresh',
      scopes: ['a', 'b'],
      expires_in: 3600,
      obtained_at: NOW,
    });
  });

  it('keeps refresh token and scopes of the previous token', () => {
    const refreshed = mapper.toToken({ access_token: 'neu' }, NOW, token);

    expect(refreshed.refresh_token).toBe(token.refresh_token);
    expect(refreshed.scopes).toEqual(token.scopes);
    expect(refreshed.expires_in).toBeNull();
  });

  it('fails without access token', () => {
    expect(() => {
      return mapper.toToken({}, NOW);
    }).toThrow();
  });
});
