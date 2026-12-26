import type { Request, Response } from 'express';
import type { KeycloakTokenVerifier } from '../../auth/services/index.js';
import { McpAuthorization } from './mcp-authorization.service.js';

const RESOURCE = 'https://mcp.thoraxia.de/mcp';
const config = {
  resourceUrl: RESOURCE,
  authorizationServer: 'https://auth.thoraxia.de/realms/azkaban',
};
const verifier = {
  verify: async (token: string) => {
    if (token === 'mcp') {
      return { aud: ['azkaban-api', RESOURCE] };
    }
    if (token === 'api') {
      return { aud: 'azkaban-api' };
    }
    throw new Error('invalid');
  },
} as unknown as KeycloakTokenVerifier;

const requestWith = (authorization?: string): Request => {
  return { headers: { authorization } } as unknown as Request;
};

const fakeResponse = () => {
  const response = {
    status: jest.fn(),
    setHeader: jest.fn(),
    json: jest.fn(),
  };
  response.status.mockReturnValue(response);
  response.setHeader.mockReturnValue(response);
  return response;
};

describe('McpAuthorization', () => {
  const authorization = new McpAuthorization(verifier, config);

  it('lets a token for the mcp endpoint through', async () => {
    const response = fakeResponse();

    expect(
      await authorization.allows(
        requestWith('Bearer mcp'),
        response as unknown as Response,
      ),
    ).toBe(true);
    expect(response.status).not.toHaveBeenCalled();
  });

  it.each([undefined, 'Bearer api', 'Bearer kaputt'])(
    'answers 401 with the way to sign in for %s',
    async (header) => {
      const response = fakeResponse();

      expect(
        await authorization.allows(
          requestWith(header),
          response as unknown as Response,
        ),
      ).toBe(false);
      expect(response.status).toHaveBeenCalledWith(401);
      expect(response.setHeader).toHaveBeenCalledWith(
        'WWW-Authenticate',
        expect.stringContaining('resource_metadata='),
      );
    },
  );
});
