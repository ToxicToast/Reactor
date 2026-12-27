import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MCP_ANNOTATIONS, MCP_TOOL_ACTIONS } from '../constants/index.js';
import type { ListableGateway, McpEntity } from '../interfaces/index.js';
import { McpListSchema } from '../schemas/index.js';
import { toolNameOf } from './tool-name-of.function.js';
import { toolResultOf } from './tool-result-of.function.js';

export const registerListTool = (
  server: McpServer,
  entity: McpEntity,
  gateway: ListableGateway,
): void => {
  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.LIST),
    {
      title: `List ${entity.plural}`,
      description: `Lists ${entity.plural} with their ids. with_deleted also shows deleted ones, e.g. to restore them.`,
      inputSchema: McpListSchema,
      annotations: MCP_ANNOTATIONS.READ,
    },
    async (input) => {
      return toolResultOf(gateway.list(input));
    },
  );
};
