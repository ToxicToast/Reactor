import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { BringGateway } from '../../bring/bring.gateway.js';
import {
  MCP_ANNOTATIONS,
  MCP_ENTITIES,
  MCP_TOOL_ACTIONS,
} from '../constants/index.js';
import { toolNameOf, toolResultOf } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

const { BRING_LIST } = MCP_ENTITIES;

export class BringTools implements McpTools {
  constructor(private readonly bring: BringGateway) {}

  register(server: McpServer): void {
    server.registerTool(
      toolNameOf(BRING_LIST, MCP_TOOL_ACTIONS.SYNC),
      {
        title: 'Sync to Bring!',
        description:
          'Writes the Foodfolio shopping list (items below their minimum stock and open entries) to the Bring! list right now. This also happens on every Foodfolio change; use it e.g. after the Bring! list was edited by hand. Nothing flows back from Bring! to Foodfolio. Returns how many articles were written and removed.',
        annotations: { ...MCP_ANNOTATIONS.IDEMPOTENT, openWorldHint: true },
      },
      async () => {
        return toolResultOf(this.bring.sync());
      },
    );
  }
}
