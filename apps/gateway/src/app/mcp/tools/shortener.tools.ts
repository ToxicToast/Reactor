import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { IdParamDto, RangeSchema } from '../../common/dtos/index.js';
import { CreateLinkDto, UpdateLinkDto } from '../../shortener/dtos/index.js';
import type { LinkGateway } from '../../shortener/link.gateway.js';
import {
  MCP_ANNOTATIONS,
  MCP_ENTITIES,
  MCP_TOOL_ACTIONS,
} from '../constants/index.js';
import {
  registerDeleteRestoreTools,
  registerGetTool,
  registerListTool,
  toolNameOf,
  toolResultOf,
} from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

const { SHORTENER_LINK } = MCP_ENTITIES;

export class ShortenerTools implements McpTools {
  constructor(private readonly links: LinkGateway) {}

  register(server: McpServer): void {
    registerListTool(server, SHORTENER_LINK, this.links);
    registerGetTool(server, SHORTENER_LINK, this.links);
    server.registerTool(
      toolNameOf(SHORTENER_LINK, MCP_TOOL_ACTIONS.STATS),
      {
        title: 'Short link stats',
        description:
          'Click statistics of a short link: total, per day, referrers, devices (bots included), browsers and countries, optionally between from and to (ISO 8601 date-times).',
        inputSchema: IdParamDto.schema.extend(RangeSchema.shape),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.links.stats(input));
      },
    );
    server.registerTool(
      toolNameOf(SHORTENER_LINK, MCP_TOOL_ACTIONS.CREATE),
      {
        title: 'Create a short link',
        description: 'Creates a short link to a target url.',
        inputSchema: CreateLinkDto.schema,
      },
      async (input) => {
        return toolResultOf(this.links.create(input));
      },
    );
    server.registerTool(
      toolNameOf(SHORTENER_LINK, MCP_TOOL_ACTIONS.UPDATE),
      {
        title: 'Update a short link',
        description:
          'Changes target, description or active flag of a short link; an inactive link no longer redirects.',
        inputSchema: IdParamDto.schema.extend(UpdateLinkDto.schema.shape),
      },
      async (input) => {
        return toolResultOf(this.links.update(input));
      },
    );
    registerDeleteRestoreTools(server, SHORTENER_LINK, this.links);
  }
}
