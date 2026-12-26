import { InMemoryOAuthTokenStore } from '@toxictoast/shared-application/testing';
import { jsonResponse } from '@toxictoast/shared-system/testing';
import type { HttpFetch } from '@toxictoast/shared-types';
import { tiktokAccountAnemic } from '@toxictoast/tiktok-application/testing';
import type { TikTokAccountId } from '@toxictoast/tiktok-domain';
import { TikTokApiError } from '../errors/index.js';
import { TikTokApiClient } from './tiktok-api-client.service.js';
import { TikTokApiVideoSource } from './tiktok-api-video-source.service.js';
import { TikTokConnection } from './tiktok-connection.service.js';

const ACCOUNT_ID = '0192f3a0-0000-7000-8000-000000000c01' as TikTokAccountId;
const NOW = new Date('2026-12-01T12:00:00Z');
const OK = { code: 'ok', message: '', log_id: 'log-1' };

const apiVideo = (id: string): object => {
  return {
    id,
    title: `Video ${id}`,
    share_url: `https://www.tiktok.com/@toxictoast/video/${id}`,
    create_time: 1764590400,
    view_count: 10,
  };
};

describe('TikTokApiVideoSource', () => {
  const account = tiktokAccountAnemic(ACCOUNT_ID);
  const bodies: Array<{ path: string; body: Record<string, unknown> }> = [];
  let failWith: string | null = null;

  const fakeFetch: HttpFetch = async (url, init) => {
    const body = JSON.parse(String(init.body)) as Record<string, unknown>;
    bodies.push({ path: url.pathname, body });
    if (failWith) {
      return jsonResponse(
        {
          data: {},
          error: { code: failWith, message: 'Token invalid', log_id: 'log-2' },
        },
        401,
      );
    }
    if (url.pathname === '/v2/video/list/') {
      if (body['cursor'] === undefined) {
        return jsonResponse({
          data: {
            videos: [apiVideo('1'), apiVideo('2')],
            cursor: 111,
            has_more: true,
          },
          error: OK,
        });
      }
      return jsonResponse({
        data: { videos: [apiVideo('3')], cursor: 222, has_more: false },
        error: OK,
      });
    }
    const ids = (body['filters'] as { video_ids: Array<string> }).video_ids;
    return jsonResponse({ data: { videos: ids.map(apiVideo) }, error: OK });
  };

  let source: TikTokApiVideoSource;

  beforeEach(async () => {
    bodies.length = 0;
    failWith = null;
    const tokens = new InMemoryOAuthTokenStore<TikTokAccountId>();
    await tokens.save(ACCOUNT_ID, {
      access_token: 'act.fresh',
      refresh_token: 'rft',
      scopes: ['video.list'],
      expires_in: 7200,
      obtained_at: NOW,
    });
    const connection = new TikTokConnection(
      tokens,
      { refresh: jest.fn() },
      { now: () => NOW },
    );
    source = new TikTokApiVideoSource(
      connection,
      new TikTokApiClient(fakeFetch),
    );
  });

  it('pages through the list with the cursor', async () => {
    const videos = await source.listVideos(account);

    expect(
      videos.map((video) => {
        return video.video_id;
      }),
    ).toEqual(['1', '2', '3']);
    expect(
      bodies.map((entry) => {
        return entry.body;
      }),
    ).toEqual([{ max_count: 20 }, { max_count: 20, cursor: 111 }]);
  });

  it('queries at most twenty ids per request', async () => {
    const ids = Array.from({ length: 25 }, (_, index) => {
      return `${index}`;
    });

    const videos = await source.videos(account, ids);

    expect(videos).toHaveLength(25);
    expect(
      bodies.map((entry) => {
        return (entry.body['filters'] as { video_ids: Array<string> }).video_ids
          .length;
      }),
    ).toEqual([20, 5]);
  });

  it('throws when tiktok reports an error code', async () => {
    failWith = 'access_token_invalid';

    await expect(source.listVideos(account)).rejects.toBeInstanceOf(
      TikTokApiError,
    );
  });
});
