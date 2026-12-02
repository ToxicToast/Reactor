import type { OAuthToken } from '@toxictoast/shared-application';
import { InMemoryOAuthTokenStore } from '@toxictoast/shared-application/testing';
import { NotFoundError } from '@toxictoast/shared-kernel';
import { tiktokAccountAnemic } from '@toxictoast/tiktok-application/testing';
import type { TikTokAccountId } from '@toxictoast/tiktok-domain';
import { TikTokConnection } from './tiktok-connection.service.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000c01' as TikTokAccountId;
const NOW = new Date('2026-12-01T12:00:00Z');

const tokenAt = (obtainedAt: Date, accessToken: string): OAuthToken => {
  return {
    access_token: accessToken,
    refresh_token: `${accessToken}.refresh`,
    scopes: ['video.list'],
    expires_in: 7200,
    obtained_at: obtainedAt,
  };
};

describe('TikTokConnection', () => {
  const account = tiktokAccountAnemic(ACCOUNT_ID);
  let tokens: InMemoryOAuthTokenStore<TikTokAccountId>;
  let refresh: jest.Mock<Promise<OAuthToken>, [string]>;
  let connection: TikTokConnection;

  beforeEach(() => {
    tokens = new InMemoryOAuthTokenStore<TikTokAccountId>();
    refresh = jest.fn<Promise<OAuthToken>, [string]>(async () => {
      return tokenAt(NOW, 'act.renewed');
    });
    connection = new TikTokConnection(tokens, { refresh }, { now: () => NOW });
  });

  it('uses the stored token while it is fresh', async () => {
    await tokens.save(ACCOUNT_ID, tokenAt(NOW, 'act.fresh'));

    expect(await connection.accessToken(account)).toBe('act.fresh');
    expect(refresh).not.toHaveBeenCalled();
  });

  it('renews an expiring token and stores the rotated refresh token', async () => {
    await tokens.save(
      ACCOUNT_ID,
      tokenAt(new Date('2026-12-01T10:00:00Z'), 'act.old'),
    );

    expect(await connection.accessToken(account)).toBe('act.renewed');
    expect(refresh).toHaveBeenCalledWith('act.old.refresh');
    expect(await tokens.find(ACCOUNT_ID)).toEqual(tokenAt(NOW, 'act.renewed'));
  });

  it('shares one refresh between parallel calls', async () => {
    await tokens.save(
      ACCOUNT_ID,
      tokenAt(new Date('2026-12-01T10:00:00Z'), 'act.old'),
    );

    const results = await Promise.all([
      connection.accessToken(account),
      connection.accessToken(account),
    ]);

    expect(results).toEqual(['act.renewed', 'act.renewed']);
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it('fails without a stored token', async () => {
    await expect(connection.accessToken(account)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
