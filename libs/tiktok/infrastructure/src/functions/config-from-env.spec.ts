import { tiktokConfigFromEnv } from './tiktok-config-from-env.function.js';

describe('tiktokConfigFromEnv', () => {
  it('reads client key and secret', () => {
    expect(
      tiktokConfigFromEnv({
        TIKTOK_CLIENT_KEY: 'client',
        TIKTOK_CLIENT_SECRET: 'secret',
      }),
    ).toEqual({ clientKey: 'client', clientSecret: 'secret' });
  });

  it('fails without client secret', () => {
    expect(() => {
      return tiktokConfigFromEnv({ TIKTOK_CLIENT_KEY: 'client' });
    }).toThrow();
  });
});
