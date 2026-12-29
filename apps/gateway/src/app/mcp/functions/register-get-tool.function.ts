import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MCP_ANNOTATIONS, MCP_TOOL_ACTIONS } from '../constants/index.js';
import type { GettableGateway, McpEntity } from '../interfaces/index.js';
import { McpGetSchema } from '../schemas/index.js';
import { toolNameOf } from './tool-name-of.function.js';
import { toolResultOf } from './tool-result-of.function.js';

export const registerGetTool = (
  server: McpServer,
  entity: McpEntity,
  gateway: GettableGateway,
): void => {
  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.GET),
    {
      title: `Get a ${entity.singular}`,
      description: `Gets one ${entity.singular} by id.`,
      inputSchema: McpGetSchema,
      annotations: MCP_ANNOTATIONS.READ,
    },
    async (input) => {
      return toolResultOf(gateway.get(input));
    },
  );
};
