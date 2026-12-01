import { INSTAGRAM_SCOPES } from '@toxictoast/instagram-application';
import { ValidationError } from '@toxictoast/shared-kernel';
import type { MetaFetch } from '../types/index.js';
import { MetaGraphClient } from './meta-graph-client.service.js';
import { MetaInstagramAuthClient } from './meta-instagram-auth-client.service.js';

const NOW = new Date('2026-11-29T12:00:00Z');
const REDIRECT = 'http://localhost:4000/admin/instagram/callback';

const json = (body: unknown, status = 200): Response => {
  return new Response(JSON.stringify(body), { status });
};

describe('MetaInstagramAuthClient', () => {
  const calls: Array<{ url: URL; authorization: string | null }> = [];

  const fakeFetch: MetaFetch = async (url, init) => {
    const headers = new Headers(init.headers);
    calls.push({ url, authorization: headers.get('Authorization') });
    if (url.pathname.endsWith('/oauth/access_token')) {
      if (url.searchParams.get('code') === 'kaputt') {
        return json({ error: { message: 'Invalid code', code: 100 } }, 400);
      }
      return json({
        access_token: url.searchParams.has('fb_exchange_token')
          ? 'long-user-token'
          : 'short-user-token',
      });
    }
    if (url.pathname.endsWith('/me/permissions')) {
      return json({
        data: INSTAGRAM_SCOPES.map((permission) => {
          return { permission, status: 'granted' };
        }),
      });
    }
    if (url.pathname.endsWith('/me/accounts')) {
      return json({
        data: [
          { id: '111', name: 'Privat', access_token: 'other' },
          {
            id: '222',
            name: 'ToxicToast',
            access_token: 'page-token',
            instagram_business_account: { id: '17841405822304914' },
          },
        ],
      });
    }
    return json({
      id: '17841405822304914',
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

  it('exchanges the code for the page token of the instagram page', async () => {
    const authorization = await client.exchangeCode('code-1', REDIRECT);

    expect(authorization).toEqual({
      profile: {
        instagram_id: '17841405822304914',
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
