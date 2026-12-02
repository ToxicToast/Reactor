import { instagramConfigFromEnv } from './instagram-config-from-env.function.js';

describe('instagramConfigFromEnv', () => {
  it('reads app id and secret', () => {
    expect(
      instagramConfigFromEnv({
        INSTAGRAM_CLIENT_ID: 'app',
        INSTAGRAM_CLIENT_SECRET: 'secret',
      }),
    ).toEqual({ clientId: 'app', clientSecret: 'secret' });
  });

  it('fails without app secret', () => {
    expect(() => {
      return instagramConfigFromEnv({ INSTAGRAM_CLIENT_ID: 'app' });
    }).toThrow();
  });
});
