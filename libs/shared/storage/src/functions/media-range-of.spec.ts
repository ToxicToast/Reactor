import { mediaRangeOf } from './media-range-of.function.js';

const MEDIA_URL = 'https://storage.test/download/clips/clip.mp4';

describe('mediaRangeOf', () => {
  const calls: Array<RequestInit> = [];
  const answer = (status: number) => {
    return async (_url: string, init: RequestInit): Promise<Response> => {
      calls.push(init);
      return new Response(status === 404 ? null : 'bytes', { status });
    };
  };

  beforeEach(() => {
    calls.length = 0;
  });

  it('asks for an open range from an offset', async () => {
    await mediaRangeOf(answer(206), MEDIA_URL, 400);

    expect((calls[0].headers as Record<string, string>)['Range']).toBe(
      'bytes=400-',
    );
  });

  it('asks for a closed range for a chunk', async () => {
    await mediaRangeOf(answer(206), MEDIA_URL, 0, 9_999_999);

    expect((calls[0].headers as Record<string, string>)['Range']).toBe(
      'bytes=0-9999999',
    );
  });

  it('limits the read to the transfer timeout', async () => {
    await mediaRangeOf(answer(206), MEDIA_URL, 0);

    expect(calls[0].signal).toBeInstanceOf(AbortSignal);
  });

  it('accepts the whole file only when the whole file was asked for', async () => {
    await expect(
      mediaRangeOf(answer(200), MEDIA_URL, 0),
    ).resolves.toBeDefined();
    await expect(
      mediaRangeOf(answer(200), MEDIA_URL, 0, 9_999_999),
    ).rejects.toMatchObject({ retryable: true });
  });

  it('gives up when the file is missing', async () => {
    await expect(mediaRangeOf(answer(404), MEDIA_URL, 0)).rejects.toMatchObject(
      {
        message: 'The clip file is missing in storage',
        retryable: false,
      },
    );
  });

  it('retries later when storage cannot be reached', async () => {
    const offline = async (): Promise<Response> => {
      throw new Error('connect ECONNREFUSED');
    };

    await expect(mediaRangeOf(offline, MEDIA_URL, 0)).rejects.toMatchObject({
      message: 'Storage could not be reached: connect ECONNREFUSED',
      retryable: true,
    });
  });
});
