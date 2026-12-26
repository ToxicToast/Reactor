import { instagramAccountAnemic } from '@toxictoast/instagram-application/testing';
import { NotFoundError } from '@toxictoast/shared-kernel';
import type { HttpFetch } from '@toxictoast/shared-types';
import type { InstagramConnection } from './instagram-connection.service.js';
import { MetaGraphClient } from './meta-graph-client.service.js';
import { MetaInstagramReelPublisher } from './meta-instagram-reel-publisher.service.js';

const MEDIA_URL =
  'https://storage.test/download/clips/clip.mp4?X-Amz-Signature=abc';
const account = instagramAccountAnemic('0192f3a0-0000-7000-8000-000000000b01');

const connection = {
  pageToken: async () => 'page-token',
} as unknown as InstagramConnection;

const json = (body: unknown, status = 200): Response => {
  return new Response(JSON.stringify(body), { status });
};

const metaError = (code: number, status = 400): Response => {
  return json({ error: { message: 'nope', code } }, status);
};

describe('MetaInstagramReelPublisher', () => {
  const calls: Array<{ url: URL; init: RequestInit }> = [];
  let answers: Array<Response> = [];
  let sleeps = 0;
  const fakeFetch: HttpFetch = async (url, init) => {
    calls.push({ url, init });
    const next = answers.shift();
    if (!next) {
      throw new Error('socket hang up');
    }
    return next;
  };
  const publisher = new MetaInstagramReelPublisher(
    connection,
    new MetaGraphClient(fakeFetch),
    async () => {
      sleeps += 1;
    },
  );

  beforeEach(() => {
    calls.length = 0;
    answers = [];
    sleeps = 0;
  });

  it('creates a reel container as form post with the token in the header', async () => {
    answers = [json({ id: 'container-1' })];

    const container = await publisher.createContainer(
      account,
      MEDIA_URL,
      'Der Flamer #wow',
    );

    expect(container).toBe('container-1');
    expect(calls[0].url.pathname).toBe(`/v27.0/${account.instagram_id}/media`);
    expect(calls[0].url.search).toBe('');
    expect(calls[0].init.method).toBe('POST');
    expect(
      (calls[0].init.headers as Record<string, string>)['Authorization'],
    ).toBe('Bearer page-token');
    const body = new URLSearchParams(String(calls[0].init.body));
    expect(body.get('media_type')).toBe('REELS');
    expect(body.get('video_url')).toBe(MEDIA_URL);
    expect(body.get('caption')).toBe('Der Flamer #wow');
  });

  it('polls until the container is finished', async () => {
    answers = [
      json({ status_code: 'IN_PROGRESS' }),
      json({ status_code: 'IN_PROGRESS' }),
      json({ status_code: 'FINISHED' }),
    ];

    const status = await publisher.waitForContainer(account, 'container-1');

    expect(status).toEqual({ state: 'finished', detail: null });
    expect(calls).toHaveLength(3);
    expect(sleeps).toBe(2);
    expect(calls[0].url.searchParams.get('fields')).toBe('status_code,status');
  });

  it('reports a failed container with metas reason', async () => {
    answers = [json({ status_code: 'ERROR', status: 'ERROR: video too long' })];

    expect(await publisher.waitForContainer(account, 'container-1')).toEqual({
      state: 'failed',
      detail: 'ERROR: video too long',
    });
  });

  it('gives up waiting after the poll limit and retries later', async () => {
    answers = Array.from({ length: 60 }, () => {
      return json({ status_code: 'IN_PROGRESS' });
    });

    await expect(
      publisher.waitForContainer(account, 'container-1'),
    ).rejects.toMatchObject({ retryable: true });
    expect(calls).toHaveLength(60);
    expect(sleeps).toBe(59);
  });

  it('publishes the container and returns the media id', async () => {
    answers = [json({ id: 'media-1' })];

    const mediaId = await publisher.publishContainer(account, 'container-1');

    expect(mediaId).toBe('media-1');
    expect(calls[0].url.pathname).toBe(
      `/v27.0/${account.instagram_id}/media_publish`,
    );
    expect(
      new URLSearchParams(String(calls[0].init.body)).get('creation_id'),
    ).toBe('container-1');
  });

  it('classifies meta errors', async () => {
    answers = [metaError(190)];
    await expect(
      publisher.publishContainer(account, 'container-1'),
    ).rejects.toMatchObject({ retryable: false });

    answers = [metaError(9004)];
    await expect(
      publisher.createContainer(account, MEDIA_URL, null),
    ).rejects.toMatchObject({ retryable: true });

    answers = [metaError(999, 503)];
    await expect(
      publisher.publishContainer(account, 'container-1'),
    ).rejects.toMatchObject({ retryable: true });

    answers = [metaError(999, 400)];
    await expect(
      publisher.publishContainer(account, 'container-1'),
    ).rejects.toMatchObject({ retryable: false });
  });

  it('retries network errors later', async () => {
    await expect(
      publisher.publishContainer(account, 'container-1'),
    ).rejects.toMatchObject({ retryable: true });
  });

  it('gives up without a stored token', async () => {
    const missing = new MetaInstagramReelPublisher(
      {
        pageToken: async () => {
          throw new NotFoundError('Instagram token', account.instagram_id);
        },
      } as unknown as InstagramConnection,
      new MetaGraphClient(fakeFetch),
    );

    await expect(
      missing.createContainer(account, MEDIA_URL, null),
    ).rejects.toMatchObject({ retryable: false });
    expect(calls).toEqual([]);
  });
});
