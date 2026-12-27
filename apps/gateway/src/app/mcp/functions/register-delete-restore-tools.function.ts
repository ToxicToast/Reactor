import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { IdParamDto } from '../../common/dtos/index.js';
import { MCP_ANNOTATIONS, MCP_TOOL_ACTIONS } from '../constants/index.js';
import type { McpEntity, RemovableGateway } from '../interfaces/index.js';
import { toolNameOf } from './tool-name-of.function.js';
import { toolResultOf } from './tool-result-of.function.js';

export const registerDeleteRestoreTools = (
  server: McpServer,
  entity: McpEntity,
  gateway: RemovableGateway,
): void => {
  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.DELETE),
    {
      title: `Delete a ${entity.singular}`,
      description: `Deletes a ${entity.singular}. It can be restored later.`,
      inputSchema: IdParamDto.schema,
      annotations: MCP_ANNOTATIONS.DESTRUCTIVE,
    },
    async ({ id }) => {
      return toolResultOf(gateway.delete(id));
    },
  );

  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.RESTORE),
    {
      title: `Restore a ${entity.singular}`,
      description: `Restores a deleted ${entity.singular}.`,
      inputSchema: IdParamDto.schema,
      annotations: MCP_ANNOTATIONS.IDEMPOTENT,
    },
    async ({ id }) => {
      return toolResultOf(gateway.restore(id));
    },
  );
};
