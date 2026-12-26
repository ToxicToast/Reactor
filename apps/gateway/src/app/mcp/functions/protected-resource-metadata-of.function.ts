import { MCP_AUTH, MCP_SERVER } from '../constants/index.js';
import type {
  McpConfig,
  ProtectedResourceMetadata,
} from '../interfaces/index.js';

export const protectedResourceMetadataOf = (
  config: McpConfig,
): ProtectedResourceMetadata => {
  return {
    resource: config.resourceUrl,
    authorization_servers: [config.authorizationServer],
    bearer_methods_supported: MCP_AUTH.BEARER_METHODS,
    resource_name: MCP_SERVER.NAME,
  };
};
