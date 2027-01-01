import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ActorContext } from '@toxictoast/shared-system';
import { actorViewOf } from '../../auth/functions/index.js';
import { MCP_ANNOTATIONS, MCP_TOOL_NAMES } from '../constants/index.js';
import { jsonContent } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

export class SessionTools implements McpTools {
  constructor(private readonly actors: ActorContext) {}

  register(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.WHOAMI,
      {
        title: 'Who am I',
        description:
          'Shows who is signed in to Azkaban and which permissions the session has.',
        annotations: MCP_ANNOTATIONS.READ,
      },
      async () => {
        return jsonContent(actorViewOf(this.actors.current()));
      },
    );
  }
}
