import { NotFoundError } from '@toxictoast/shared-kernel';
import { jsonResponse } from '@toxictoast/shared-system/testing';
import { tiktokAccountAnemic } from '@toxictoast/tiktok-application/testing';
import { TikTokApiClient } from './tiktok-api-client.service.js';
import type { TikTokConnection } from './tiktok-connection.service.js';
import { TikTokInboxDraftUploader } from './tiktok-inbox-draft-uploader.service.js';

const MEDIA_URL = 'https://storage.test/download/clips/clip.mp4';
const UPLOAD_URL = 'https://open-upload.test/upload?upload_id=1';
const MB = 1024 * 1024;
const account = tiktokAccountAnemic('0192f3a0-0000-7000-8000-000000000c01');

const connection = {
  accessToken: async () => 'access-1',
} as unknown as TikTokConnection;

const ok = <T>(data: T): Response => {
  return jsonResponse({ data, error: { code: 'ok', message: '' } });
};

const apiError = (status: number, code: string): Response => {
  return jsonResponse({ error: { code, message: code } }, status);
};

describe('TikTokInboxDraftUploader', () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  let answers: Array<Response> = [];
  let sleeps = 0;
  const fakeFetch = async (
    url: URL | string,
    init: RequestInit,
  ): Promise<Response> => {
    calls.push({ url: String(url), init });
    const next = answers.shift();
    if (!next) {
      throw new Error('socket hang up');
    }
    return next;
  };
  const uploaderWith = (tokens: TikTokConnection): TikTokInboxDraftUploader => {
    return new TikTokInboxDraftUploader(
      tokens,
      new TikTokApiClient(fakeFetch),
      fakeFetch,
      async () => {
        sleeps += 1;
      },
    );
  };
  const uploader = uploaderWith(connection);

  beforeEach(() => {
    calls.length = 0;
    answers = [];
    sleeps = 0;
  });

  const headersOf = (index: number): Record<string, string> => {
    return calls[index].init.headers as Record<string, string>;
  };

  it('uploads a large file in chunks, the last one takes the rest', async () => {
    const size = 25 * MB;
    answers = [
      ok({ publish_id: 'v_inbox_file~v2.1', upload_url: UPLOAD_URL }),
      new Response('chunk', { status: 206 }),
      new Response(null, { status: 206 }),
      new Response('chunk', { status: 206 }),
      new Response(null, { status: 201 }),
    ];

    const publishId = await uploader.upload(
      account,
      MEDIA_URL,
      'video/mp4',
      size,
    );

    expect(publishId).toBe('v_inbox_file~v2.1');
    expect(calls[0].url).toBe(
      'https://open.tiktokapis.com/v2/post/publish/inbox/video/init/',
    );
    expect(JSON.parse(String(calls[0].init.body))).toEqual({
      source_info: {
        source: 'FILE_UPLOAD',
        video_size: size,
        chunk_size: 10 * MB,
        total_chunk_count: 2,
      },
    });
    expect(headersOf(1)['Range']).toBe(`bytes=0-${10 * MB - 1}`);
    expect(headersOf(2)['Content-Range']).toBe(
      `bytes 0-${10 * MB - 1}/${size}`,
    );
    expect(headersOf(2)['Content-Type']).toBe('video/mp4');
    expect(headersOf(3)['Range']).toBe(`bytes=${10 * MB}-${size - 1}`);
    expect(headersOf(4)['Content-Range']).toBe(
      `bytes ${10 * MB}-${size - 1}/${size}`,
    );
    expect(headersOf(4)['Content-Length']).toBe(`${15 * MB}`);
  });

  it('uploads a small file as one chunk', async () => {
    answers = [
      ok({ publish_id: 'v_inbox_file~v2.1', upload_url: UPLOAD_URL }),
      new Response('chunk', { status: 206 }),
      new Response(null, { status: 201 }),
    ];

    await uploader.upload(account, MEDIA_URL, 'video/mp4', 8_605_316);

    expect(JSON.parse(String(calls[0].init.body)).source_info).toEqual({
      source: 'FILE_UPLOAD',
      video_size: 8_605_316,
      chunk_size: 8_605_316,
      total_chunk_count: 1,
    });
  });

  it('waits until the draft reached the inbox', async () => {
    answers = [
      ok({ status: 'PROCESSING_UPLOAD' }),
      ok({ status: 'SEND_TO_USER_INBOX' }),
    ];

    const status = await uploader.waitForInbox(account, 'v_inbox_file~v2.1');

    expect(status).toEqual({
      state: 'delivered',
      detail: null,
      retryable: false,
    });
    expect(sleeps).toBe(1);
    expect(JSON.parse(String(calls[0].init.body))).toEqual({
      publish_id: 'v_inbox_file~v2.1',
    });
    expect(calls[0].url).toBe(
      'https://open.tiktokapis.com/v2/post/publish/status/fetch/',
    );
  });

  it('marks only internal failures as retryable', async () => {
    answers = [ok({ status: 'FAILED', fail_reason: 'internal' })];
    expect(await uploader.waitForInbox(account, 'p')).toEqual({
      state: 'failed',
      detail: 'internal',
      retryable: true,
    });

    answers = [ok({ status: 'FAILED', fail_reason: 'duration_check_failed' })];
    expect(await uploader.waitForInbox(account, 'p')).toMatchObject({
      retryable: false,
    });
  });

  it('returns the public video id once the draft was posted', async () => {
    answers = [
      new Response(
        '{"data":{"status":"PUBLISH_COMPLETE","publicaly_available_post_id":[7512345678901234567]},"error":{"code":"ok"}}',
      ),
    ];
    expect(await uploader.postIdOf(account, 'p')).toBe('7512345678901234567');

    answers = [ok({ status: 'SEND_TO_USER_INBOX' })];
    expect(await uploader.postIdOf(account, 'p')).toBeNull();
  });

  it('gives up waiting after the poll limit and names the last status', async () => {
    answers = Array.from({ length: 30 }, () => {
      return ok({ status: 'PROCESSING_UPLOAD', uploaded_bytes: 0 });
    });

    await expect(uploader.waitForInbox(account, 'p')).rejects.toMatchObject({
      message:
        'TikTok was still processing the draft after 30 polls (p, PROCESSING_UPLOAD, 0 bytes)',
      retryable: true,
    });
    expect(sleeps).toBe(29);
  });

  it('classifies api errors', async () => {
    answers = [apiError(403, 'spam_risk_too_many_pending_share')];
    await expect(
      uploader.upload(account, MEDIA_URL, 'video/mp4', 1000),
    ).rejects.toMatchObject({ retryable: false });

    answers = [apiError(429, 'rate_limit_exceeded')];
    await expect(
      uploader.upload(account, MEDIA_URL, 'video/mp4', 1000),
    ).rejects.toMatchObject({ retryable: true });
  });

  it('retries a chunk that tiktok rejected with a server error', async () => {
    answers = [
      ok({ publish_id: 'v_inbox_file~v2.1', upload_url: UPLOAD_URL }),
      new Response('chunk', { status: 206 }),
      new Response(null, { status: 503 }),
    ];

    await expect(
      uploader.upload(account, MEDIA_URL, 'video/mp4', 1000),
    ).rejects.toMatchObject({ retryable: true });
  });

  it('does not accept the last chunk until tiktok has every byte', async () => {
    answers = [
      ok({ publish_id: 'v_inbox_file~v2.1', upload_url: UPLOAD_URL }),
      new Response('chunk', { status: 206 }),
      new Response(null, { status: 206 }),
    ];

    await expect(
      uploader.upload(account, MEDIA_URL, 'video/mp4', 1000),
    ).rejects.toMatchObject({
      message:
        'TikTok still expected bytes after the last chunk (1000/1000 bytes sent)',
      retryable: true,
    });
  });

  it('gives up without a stored token', async () => {
    const missing = uploaderWith({
      accessToken: async () => {
        throw new NotFoundError('TikTok token', account.open_id);
      },
    } as unknown as TikTokConnection);

    await expect(
      missing.upload(account, MEDIA_URL, 'video/mp4', 1000),
    ).rejects.toMatchObject({ retryable: false });
    expect(calls).toEqual([]);
  });
});
