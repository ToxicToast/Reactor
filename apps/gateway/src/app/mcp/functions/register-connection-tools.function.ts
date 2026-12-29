import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { IdParamDto } from '../../common/dtos/index.js';
import { MCP_ANNOTATIONS, MCP_TOOL_ACTIONS } from '../constants/index.js';
import type { McpConnectionCalls, McpEntity } from '../interfaces/index.js';
import { toolNameOf } from './tool-name-of.function.js';
import { toolResultOf } from './tool-result-of.function.js';

/** list und disconnect; verbinden geht nur über den Browser-Login der Plattform */
export const registerConnectionTools = (
  server: McpServer,
  entity: McpEntity,
  calls: McpConnectionCalls,
): void => {
  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.LIST),
    {
      title: `List ${entity.plural}`,
      description: `Lists the ${entity.plural} with their ids.`,
      annotations: MCP_ANNOTATIONS.READ,
    },
    async () => {
      return toolResultOf(calls.list());
    },
  );

  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.DISCONNECT),
    {
      title: `Disconnect a ${entity.singular}`,
      description: `Disconnects a ${entity.singular} and drops its tokens. Reconnecting needs the browser login in the admin area.`,
      inputSchema: IdParamDto.schema,
      annotations: MCP_ANNOTATIONS.DESTRUCTIVE,
    },
    async ({ id }) => {
      return toolResultOf(calls.disconnect(id));
    },
  );
};
