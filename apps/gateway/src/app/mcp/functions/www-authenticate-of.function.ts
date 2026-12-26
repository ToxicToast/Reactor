import { MCP_AUTH, MCP_PATHS } from '../constants/index.js';
import type { McpConfig } from '../interfaces/index.js';

/** zeigt dem Client, wo die Metadaten und damit die Anmeldung liegen */
export const wwwAuthenticateOf = (config: McpConfig): string => {
  const resource = new URL(config.resourceUrl);
  const metadata = `${resource.origin}/${MCP_PATHS.PROTECTED_RESOURCE}${resource.pathname}`;
  return `Bearer realm="${MCP_AUTH.REALM}", resource_metadata="${metadata}"`;
};
