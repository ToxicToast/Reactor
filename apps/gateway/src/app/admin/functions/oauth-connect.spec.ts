import { oauthAdminConfigFromEnv } from './oauth-admin-config-from-env.function.js';
import { oauthConnectOptions } from './oauth-connect-options.function.js';

describe('oauth connect', () => {
  it('reads the redirect uri from the given env variable', () => {
    expect(
      oauthAdminConfigFromEnv('X_REDIRECT_URI', {
        X_REDIRECT_URI: 'http://localhost:4000/admin/x/callback',
      }),
    ).toEqual({ redirectUri: 'http://localhost:4000/admin/x/callback' });
  });

  it('fails without the redirect uri', () => {
    expect(() => {
      return oauthAdminConfigFromEnv('X_REDIRECT_URI', {});
    }).toThrow();
  });

  it('combines the platform with the redirect uri', () => {
    expect(
      oauthConnectOptions(
        {
          label: 'x',
          cookie: 'azk_x_state',
          path: '/admin/x',
          connectPath: '/admin/x/connect',
        },
        { redirectUri: 'http://localhost:4000/admin/x/callback' },
      ),
    ).toEqual({
      label: 'x',
      cookie: 'azk_x_state',
      path: '/admin/x',
      connectPath: '/admin/x/connect',
      redirectUri: 'http://localhost:4000/admin/x/callback',
    });
  });
});
