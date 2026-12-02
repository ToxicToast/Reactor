import { youtubeConfigFromEnv } from './youtube-config-from-env.function.js';

describe('youtubeConfigFromEnv', () => {
  it('reads client id and secret', () => {
    expect(
      youtubeConfigFromEnv({
        YOUTUBE_CLIENT_ID: 'client',
        YOUTUBE_CLIENT_SECRET: 'secret',
      }),
    ).toEqual({ clientId: 'client', clientSecret: 'secret' });
  });

  it('fails without client secret', () => {
    expect(() => {
      return youtubeConfigFromEnv({ YOUTUBE_CLIENT_ID: 'client' });
    }).toThrow();
  });
});
