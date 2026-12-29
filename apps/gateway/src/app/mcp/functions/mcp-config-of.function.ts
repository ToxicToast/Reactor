import { requiredEnv } from '@toxictoast/shared-system';
import type { KeycloakConfig } from '../../auth/interfaces/index.js';
import { MCP_ENV } from '../constants/index.js';
import type { McpConfig } from '../interfaces/index.js';

export const mcpConfigOf = (
  keycloak: KeycloakConfig,
  source: NodeJS.ProcessEnv = process.env,
): McpConfig => {
  return {
    resourceUrl: requiredEnv(MCP_ENV.RESOURCE_URL, source),
    authorizationServer: keycloak.issuer,
  };
};
