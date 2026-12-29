import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MCP_TOOL_ACTIONS } from '../constants/index.js';
import type { McpEntity, TreeGateway } from '../interfaces/index.js';
import { McpChangeParentSchema } from '../schemas/index.js';
import { toolNameOf } from './tool-name-of.function.js';
import { toolResultOf } from './tool-result-of.function.js';

export const registerChangeParentTool = (
  server: McpServer,
  entity: McpEntity,
  gateway: TreeGateway,
): void => {
  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.CHANGE_PARENT),
    {
      title: `Move a ${entity.singular}`,
      description: `Moves a ${entity.singular} below another parent; parent_id null moves it to the top level.`,
      inputSchema: McpChangeParentSchema,
    },
    async ({ id, parent_id }) => {
      return toolResultOf(
        gateway.changeParent({ id, parent_id: parent_id ?? undefined }),
      );
    },
  );
};
