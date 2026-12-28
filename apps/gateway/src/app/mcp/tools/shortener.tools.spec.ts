import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { LinkGateway } from '../../shortener/link.gateway.js';
import { ShortenerTools } from './shortener.tools.js';

type Handler = (input: Record<string, unknown>) => Promise<CallToolResult>;

describe('ShortenerTools', () => {
  it('registers every shortener endpoint except the redirect as a tool', () => {
    const handlers = new Map<string, Handler>();
    const server = {
      registerTool: (name: string, _config: unknown, handler: Handler) => {
        handlers.set(name, handler);
      },
    } as unknown as McpServer;

    new ShortenerTools({} as LinkGateway).register(server);

    expect(handlers.size).toBe(7);
  });
});
