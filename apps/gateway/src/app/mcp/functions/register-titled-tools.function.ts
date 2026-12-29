import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { TitleBodySchema } from '../../common/dtos/index.js';
import { MCP_TOOL_ACTIONS } from '../constants/index.js';
import type { McpEntity, TitledGateway } from '../interfaces/index.js';
import { registerDeleteRestoreTools } from './register-delete-restore-tools.function.js';
import { registerGetTool } from './register-get-tool.function.js';
import { registerListTool } from './register-list-tool.function.js';
import { registerRenameTool } from './register-rename-tool.function.js';
import { toolNameOf } from './tool-name-of.function.js';
import { toolResultOf } from './tool-result-of.function.js';

/** list, get, create, rename, delete und restore für Stammdaten mit Titel */
export const registerTitledTools = (
  server: McpServer,
  entity: McpEntity,
  gateway: TitledGateway,
): void => {
  registerListTool(server, entity, gateway);
  registerGetTool(server, entity, gateway);
  server.registerTool(
    toolNameOf(entity, MCP_TOOL_ACTIONS.CREATE),
    {
      title: `Create a ${entity.singular}`,
      description: `Creates a ${entity.singular}. Titles are unique.`,
      inputSchema: TitleBodySchema,
    },
    async (input) => {
      return toolResultOf(gateway.create(input));
    },
  );
  registerRenameTool(server, entity, gateway);
  registerDeleteRestoreTools(server, entity, gateway);
};
