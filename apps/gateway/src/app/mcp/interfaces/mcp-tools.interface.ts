import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

/** ein Bereich, der seine Tools am Server anmeldet */
export interface McpTools {
  register(server: McpServer): void;
}
