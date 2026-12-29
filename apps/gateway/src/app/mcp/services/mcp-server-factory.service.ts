import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MCP_SERVER } from '../constants/index.js';
import type { McpTools } from '../interfaces/index.js';

/** je Anfrage ein frischer Server mit allen Tools */
export class McpServerFactory {
  constructor(private readonly tools: ReadonlyArray<McpTools>) {}

  create(): McpServer {
    const server = new McpServer({
      name: MCP_SERVER.NAME,
      version: MCP_SERVER.VERSION,
    });
    for (const area of this.tools) {
      area.register(server);
    }
    return server;
  }
}
