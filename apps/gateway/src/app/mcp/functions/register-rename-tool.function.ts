import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MCP_TOOL_ACTIONS } from '../constants/index.js';
import type { McpEntity, RenamableGateway } from '../interfaces/index.js';
import { McpRenameSchema } from '../schemas/index.js';
import { toolNameOf } from './tool-name-of.function.js';
import { toolResultOf } from './tool-result-of.function.js';

export const registerRenameTool = (
  server: McpServer,
  entity: McpEntity,
  gateway: RenamableGateway,
): void => {
  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.RENAME),
    {
      title: `Rename a ${entity.singular}`,
      description: `Gives a ${entity.singular} a new title.`,
      inputSchema: McpRenameSchema,
    },
    async (input) => {
      return toolResultOf(gateway.update(input));
    },
  );
};
