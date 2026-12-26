import { ValidationError } from '@toxictoast/shared-kernel';
import { jsonResponse } from '@toxictoast/shared-system/testing';
import type { HttpFetch } from '@toxictoast/shared-types';
import { TIKTOK_SCOPES } from '@toxictoast/tiktok-application';
import { TikTokApiError } from '../errors/index.js';
import { TikTokApiClient } from './tiktok-api-client.service.js';
import { TikTokLoginKitAuthClient } from './tiktok-login-kit-auth-client.service.js';

const NOW = new Date('2026-12-01T12:00:00Z');
const REDIRECT = 'https://api.thoraxia.de/admin/tiktok/callback';
const OPEN_ID = '723f24d7-e717-40f8-a2b6-cb8464cd23b4';

describe('TikTokLoginKitAuthClient', () => {
  const calls: Array<{ url: URL; init: RequestInit }> = [];

  const fakeFetch: HttpFetch = async (url, init) => {
    calls.push({ url, init });
    if (url.pathname === '/v2/oauth/token/') {
      const form = new URLSearchParams(String(init.body));
      if (form.get('code') === 'kaputt') {
        return jsonResponse(
          {
            error: 'invalid_grant',
            error_description: 'Code expired',
            log_id: 'log-1',
          },
          400,
        );
      }
      if (form.get('refresh_token') === 'verbraucht') {
        return jsonResponse(
          {
            error: 'invalid_grant',
            error_description: 'Refresh token is invalid',
            log_id: 'log-2',
          },
          400,
        );
      }
      if (form.get('refresh_token') === 'stoerung') {
        return jsonResponse(
          {
            error: 'server_error',
            error_description: 'Try again',
            log_id: 'log-3',
          },
          500,
        );
      }
      return jsonResponse({
        access_token:
          form.get('grant_type') === 'refresh_token'
            ? 'act.renewed'
            : 'act.first',
        expires_in: 7200,
        refresh_token: 'rft.next',
        refresh_expires_in: 15552000,
        open_id: OPEN_ID,
        scope: TIKTOK_SCOPES.join(','),
        token_type: 'Bearer',
      });
    }
    return jsonResponse({
      data: {
        user: {
          open_id: OPEN_ID,
          username: 'toxictoast',
          display_name: 'ToxicToast',
          follower_count: 120,
          video_count: 25,
        },
      },
      error: { code: 'ok', message: '', log_id: 'log-4' },
    });
  };

  const client = new TikTokLoginKitAuthClient(
    { clientKey: 'client', clientSecret: 'secret' },
    new TikTokApiClient(fakeFetch),
    { now: () => NOW },
  );

  beforeEach(() => {
    calls.length = 0;
  });

  it('builds the login url with comma separated scopes', () => {
    const url = new URL(
      client.authorizationUrl('state-1', REDIRECT, [
        'user.info.basic',
        'video.list',
      ]),
    );

    expect(`${url.origin}${url.pathname}`).toBe(
      'https://www.tiktok.com/v2/auth/authorize/',
    );
    expect(url.searchParams.get('client_key')).toBe('client');
    expect(url.searchParams.get('response_type')).toBe('code');
    expect(url.searchParams.get('scope')).toBe('user.info.basic,video.list');
    expect(url.searchParams.get('redirect_uri')).toBe(REDIRECT);
    expect(url.searchParams.get('state')).toBe('state-1');
  });

  it('exchanges the code and reads the profile with the new token', async () => {
    const authorization = await client.exchangeCode('code-1', REDIRECT);

    expect(authorization).toEqual({
      profile: {
        open_id: OPEN_ID,
        username: 'toxictoast',
        display_name: 'ToxicToast',
        followers: 120,
        video_count: 25,
      },
      token: {
        access_token: 'act.first',
        refresh_token: 'rft.next',
        scopes: [...TIKTOK_SCOPES],
        expires_in: 7200,
        obtained_at: NOW,
      },
    });

    const form = new URLSearchParams(String(calls[0].init.body));
    expect(form.get('grant_type')).toBe('authorization_code');
    expect(form.get('client_secret')).toBe('secret');
    expect(form.get('redirect_uri')).toBe(REDIRECT);

    const userInfo = calls[1];
    expect(new Headers(userInfo.init.headers).get('Authorization')).toBe(
      'Bearer act.first',
    );
    expect(userInfo.url.searchParams.get('fields')).toContain('username');
    expect(userInfo.url.searchParams.has('access_token')).toBe(false);
  });

  it('rejects an invalid code as validation error', async () => {
    await expect(
      client.exchangeCode('kaputt', REDIRECT),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('refreshes and returns the rotated refresh token', async () => {
    const token = await client.refresh('rft.old');

    expect(token).toMatchObject({
      access_token: 'act.renewed',
      refresh_token: 'rft.next',
      expires_in: 7200,
      obtained_at: NOW,
    });
  });

  it('asks for a reconnect when the refresh token is used up', async () => {
    await expect(client.refresh('verbraucht')).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it('passes other refresh errors through', async () => {
    await expect(client.refresh('stoerung')).rejects.toBeInstanceOf(
      TikTokApiError,
    );
  });
});
