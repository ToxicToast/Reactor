import { audienceListOf } from './audience-list-of.function.js';
import { protectedResourceMetadataOf } from './protected-resource-metadata-of.function.js';
import { wwwAuthenticateOf } from './www-authenticate-of.function.js';

const config = {
  resourceUrl: 'https://mcp.thoraxia.de/mcp',
  authorizationServer: 'https://auth.thoraxia.de/realms/azkaban',
};

describe('mcp functions', () => {
  it('points the client to the metadata below the endpoint path', () => {
    expect(wwwAuthenticateOf(config)).toBe(
      'Bearer realm="mcp", resource_metadata="https://mcp.thoraxia.de/.well-known/oauth-protected-resource/mcp"',
    );
  });

  it('names keycloak as the authorization server', () => {
    expect(protectedResourceMetadataOf(config)).toEqual({
      resource: 'https://mcp.thoraxia.de/mcp',
      authorization_servers: ['https://auth.thoraxia.de/realms/azkaban'],
      bearer_methods_supported: ['header'],
      resource_name: 'azkaban',
    });
  });

  it('reads aud as text or list', () => {
    expect(audienceListOf('azkaban-api')).toEqual(['azkaban-api']);
    expect(audienceListOf(['azkaban-api', config.resourceUrl])).toEqual([
      'azkaban-api',
      config.resourceUrl,
    ]);
    expect(audienceListOf(undefined)).toEqual([]);
  });
});
