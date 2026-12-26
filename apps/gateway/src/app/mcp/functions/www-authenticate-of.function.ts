import { MCP_AUTH, MCP_PATHS } from '../constants/index.js';
import type { McpConfig } from '../interfaces/index.js';

/** zeigt dem Client, wo die Metadaten liegen und welche Scopes er anfragen soll */
export const wwwAuthenticateOf = (config: McpConfig): string => {
  const resource = new URL(config.resourceUrl);
  const metadata = `${resource.origin}/${MCP_PATHS.PROTECTED_RESOURCE}${resource.pathname}`;
  const scope = MCP_AUTH.SCOPES.join(MCP_AUTH.SCOPE_SEPARATOR);
  return `Bearer realm="${MCP_AUTH.REALM}", resource_metadata="${metadata}", scope="${scope}"`;
};
