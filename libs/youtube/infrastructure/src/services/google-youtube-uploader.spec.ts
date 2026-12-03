import { NotFoundError } from '@toxictoast/shared-kernel';
import { YouTubePublishError } from '@toxictoast/youtube-application';
import { youtubeChannelAnemic } from '@toxictoast/youtube-application/testing';
import type { YouTubeFetch } from '../types/index.js';
import { GoogleYouTubeUploader } from './google-youtube-uploader.service.js';
import type { YouTubeConnection } from './youtube-connection.service.js';

const SESSION = 'https://upload.test/session-1';
const MEDIA = 'https://storage.test/download/clips/clip.mp4';
const METADATA = { title: 'x', description: null, privacy: 'private' };
const channel = youtubeChannelAnemic('channel-1');

const connection = {
  use: async () => ({ getAccessToken: async () => ({ token: 'access-1' }) }),
} as unknown as YouTubeConnection;

const failingConnection = (error: unknown): YouTubeConnection => {
  return {
    use: async () => {
      throw error;
    },
  } as unknown as YouTubeConnection;
};

const response = (
  status: number,
  body = '',
  headers: Record<string, string> = {},
): Response => {
  return new Response(status === 308 ? null : body, { status, headers });
};

describe('GoogleYouTubeUploader', () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  let answers: Array<Response> = [];
  const fakeFetch: YouTubeFetch = async (url, init) => {
    calls.push({ url, init });
    const next = answers.shift();
    if (!next) {
      throw new Error('no answer');
    }
    return next;
  };
  const uploader = new GoogleYouTubeUploader(connection, fakeFetch);

  beforeEach(() => {
    calls.length = 0;
    answers = [];
  });

  it('creates a session with metadata and returns its url', async () => {
    answers = [response(200, '', { location: SESSION })];

    const session = await uploader.createSession(
      channel,
      { title: 'Der Flamer', description: null, privacy: 'private' },
      1000,
    );

    expect(session).toBe(SESSION);
    const headers = calls[0].init.headers as Record<string, string>;
    expect(headers['Authorization']).toBe('Bearer access-1');
    expect(headers['X-Upload-Content-Length']).toBe('1000');
    expect(JSON.parse(String(calls[0].init.body))).toEqual({
      snippet: { title: 'Der Flamer' },
      status: { privacyStatus: 'private', selfDeclaredMadeForKids: false },
    });
  });

  it('reads how far a session got', async () => {
    answers = [response(308, '', { range: 'bytes=0-399' })];

    expect(await uploader.querySession(channel, SESSION, 1000)).toEqual({
      state: 'incomplete',
      next_offset: 400,
      video_id: null,
    });
  });

  it('streams the rest of the file from storage and returns the video id', async () => {
    answers = [
      response(206, 'rest-of-file'),
      response(200, JSON.stringify({ id: 'video-1' })),
    ];

    const videoId = await uploader.upload(channel, SESSION, MEDIA, 400, 1000);

    expect(videoId).toBe('video-1');
    expect((calls[0].init.headers as Record<string, string>)['Range']).toBe(
      'bytes=400-',
    );
    const put = calls[1].init.headers as Record<string, string>;
    expect(put['Content-Range']).toBe('bytes 400-999/1000');
    expect(put['Content-Length']).toBe('600');
  });

  it('marks quota errors as permanent and server errors as temporary', async () => {
    answers = [
      response(
        403,
        JSON.stringify({ error: { errors: [{ reason: 'quotaExceeded' }] } }),
      ),
    ];
    await expect(
      uploader.createSession(channel, METADATA, 1),
    ).rejects.toMatchObject({ retryable: false });

    answers = [response(503, 'busy')];
    await expect(
      uploader.createSession(channel, METADATA, 1),
    ).rejects.toMatchObject({ retryable: true });
  });

  it('gives up when the file is missing in storage', async () => {
    answers = [response(404)];

    await expect(
      uploader.upload(channel, SESSION, MEDIA, 0, 1000),
    ).rejects.toEqual(expect.any(YouTubePublishError));
    answers = [response(404)];
    await expect(
      uploader.upload(channel, SESSION, MEDIA, 0, 1000),
    ).rejects.toMatchObject({ retryable: false });
  });

  describe('token', () => {
    it('gives up when google rejects the refresh token', async () => {
      const rejected = new GoogleYouTubeUploader(
        failingConnection({ response: { data: { error: 'invalid_grant' } } }),
        fakeFetch,
      );

      await expect(
        rejected.createSession(channel, METADATA, 1),
      ).rejects.toMatchObject({
        message: 'Google rejected the stored token; connect the channel again',
        retryable: false,
      });
    });

    it('gives up when no token is stored', async () => {
      const missing = new GoogleYouTubeUploader(
        failingConnection(new NotFoundError('YouTubeToken', 'channel-1')),
        fakeFetch,
      );

      await expect(
        missing.createSession(channel, METADATA, 1),
      ).rejects.toMatchObject({ retryable: false });
    });

    it('tries again later when the refresh fails otherwise', async () => {
      const flaky = new GoogleYouTubeUploader(
        failingConnection(new Error('socket hang up')),
        fakeFetch,
      );

      await expect(
        flaky.createSession(channel, METADATA, 1),
      ).rejects.toMatchObject({ retryable: true });
      expect(calls).toEqual([]);
    });
  });
});
