import { INSTAGRAM_SCOPES } from '@toxictoast/instagram-application';
import { ValidationError } from '@toxictoast/shared-kernel';
import type { HttpFetch } from '@toxictoast/shared-types';
import { MetaGraphClient } from './meta-graph-client.service.js';
import { MetaInstagramAuthClient } from './meta-instagram-auth-client.service.js';

const NOW = new Date('2026-12-01T12:00:00Z');
const REDIRECT = 'http://localhost:4000/admin/instagram/callback';
const INSTAGRAM_ID = '17841405822304914';

const json = (body: unknown, status = 200): Response => {
  return new Response(JSON.stringify(body), { status });
};

describe('MetaInstagramAuthClient', () => {
  const calls: Array<{ url: URL; authorization: string | null }> = [];
  let ownPages: Array<unknown> = [];

  const fakeFetch: HttpFetch = async (url, init) => {
    const headers = new Headers(init.headers);
    calls.push({ url, authorization: headers.get('Authorization') });
    const path = url.pathname;
    if (path.endsWith('/oauth/access_token')) {
      if (url.searchParams.get('code') === 'kaputt') {
        return json({ error: { message: 'Invalid code', code: 100 } }, 400);
      }
      return json({
        access_token: url.searchParams.has('fb_exchange_token')
          ? 'long-user-token'
          : 'short-user-token',
      });
    }
    if (path.endsWith('/me/permissions')) {
      return json({
        data: INSTAGRAM_SCOPES.map((permission) => {
          return { permission, status: 'granted' };
        }),
      });
    }
    if (path.endsWith('/me/accounts')) {
      return json({ data: ownPages });
    }
    if (path.endsWith('/me/businesses')) {
      return json({ data: [{ id: '900' }] });
    }
    if (path.endsWith('/900/owned_pages')) {
      return json({
        data: [
          {
            id: '222',
            name: 'Toxictoast',
            instagram_business_account: { id: INSTAGRAM_ID },
          },
          { id: '333', name: 'Celestial-Gate' },
        ],
      });
    }
    if (path.endsWith('/222')) {
      return json({ id: '222', access_token: 'page-token' });
    }
    return json({
      id: INSTAGRAM_ID,
      username: 'toxictoastttv',
      name: 'ToxicToast',
      followers_count: 80,
      media_count: 30,
    });
  };

  const client = new MetaInstagramAuthClient(
    { clientId: 'app', clientSecret: 'secret' },
    new MetaGraphClient(fakeFetch),
    { now: () => NOW },
  );

  beforeEach(() => {
    calls.length = 0;
    ownPages = [];
  });

  it('builds the facebook login url with a code response', () => {
    const url = new URL(
      client.authorizationUrl('state-1', REDIRECT, INSTAGRAM_SCOPES),
    );

    expect(`${url.origin}${url.pathname}`).toBe(
      'https://www.facebook.com/v27.0/dialog/oauth',
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      client_id: 'app',
      redirect_uri: REDIRECT,
      state: 'state-1',
      response_type: 'code',
      scope: INSTAGRAM_SCOPES.join(','),
    });
  });

  it('finds the page through the business portfolio and fetches its page token', async () => {
    const authorization = await client.exchangeCode('code-1', REDIRECT);

    expect(authorization).toEqual({
      profile: {
        instagram_id: INSTAGRAM_ID,
        username: 'toxictoastttv',
        name: 'ToxicToast',
        followers: 80,
        media_count: 30,
      },
      page_id: '222',
      token: {
        access_token: 'page-token',
        refresh_token: null,
        scopes: [...INSTAGRAM_SCOPES].sort(),
        expires_in: null,
        obtained_at: NOW,
      },
    });
  });

  it('uses the page token from /me/accounts without asking again', async () => {
    ownPages = [
      {
        id: '222',
        name: 'Toxictoast',
        access_token: 'direct-page-token',
        instagram_business_account: { id: INSTAGRAM_ID },
      },
    ];

    const authorization = await client.exchangeCode('code-1', REDIRECT);

    expect(authorization.token.access_token).toBe('direct-page-token');
    expect(
      calls.some((call) => {
        return call.url.pathname.endsWith('/222');
      }),
    ).toBe(false);
  });

  it('reads the profile with the page token and never puts a token into the url', async () => {
    await client.exchangeCode('code-1', REDIRECT);

    const profileCall = calls[calls.length - 1];
    expect(profileCall.authorization).toBe('Bearer page-token');
    for (const call of calls) {
      expect(call.url.searchParams.has('access_token')).toBe(false);
    }
  });

  it('turns a rejected code into a validation error', async () => {
    await expect(client.exchangeCode('kaputt', REDIRECT)).rejects.toThrow(
      ValidationError,
    );
  });
});
