import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { BringGateway } from '../../bring/bring.gateway.js';
import { BringTools } from './bring.tools.js';

type Handler = (input: Record<string, unknown>) => Promise<CallToolResult>;

describe('BringTools', () => {
  it('registers the sync endpoint as a tool', () => {
    const handlers = new Map<string, Handler>();
    const server = {
      registerTool: (name: string, _config: unknown, handler: Handler) => {
        handlers.set(name, handler);
      },
    } as unknown as McpServer;

    new BringTools({} as BringGateway).register(server);

    expect([...handlers.keys()]).toEqual(['bring_list_sync']);
  });
});
