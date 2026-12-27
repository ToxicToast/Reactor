import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  IdParamDto,
  PagingSchema,
  RangeSchema,
} from '../../common/dtos/index.js';
import { CreateLinkDto, UpdateLinkDto } from '../../shortener/dtos/index.js';
import type { LinkGateway } from '../../shortener/link.gateway.js';
import { MCP_TOOL_NAMES } from '../constants/index.js';
import { toolResultOf } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

export class ShortenerTools implements McpTools {
  constructor(private readonly links: LinkGateway) {}

  register(server: McpServer): void {
    server.registerTool(
      MCP_TOOL_NAMES.SHORTENER_LIST_LINKS,
      {
        title: 'List short links',
        description:
          'Lists the short links with their targets and whether they are active.',
        inputSchema: PagingSchema,
        annotations: { readOnlyHint: true },
      },
      async ({ limit, offset }) => {
        return toolResultOf(
          this.links.list({ limit, offset, with_deleted: false }),
        );
      },
    );

    server.registerTool(
      MCP_TOOL_NAMES.SHORTENER_CREATE_LINK,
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
      MCP_TOOL_NAMES.SHORTENER_UPDATE_LINK,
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

    server.registerTool(
      MCP_TOOL_NAMES.SHORTENER_LINK_STATS,
      {
        title: 'Short link stats',
        description:
          'Click statistics of a short link: total, per day, referrers, devices, browsers and countries, optionally between from and to (ISO 8601 date-times).',
        inputSchema: IdParamDto.schema.extend(RangeSchema.shape),
        annotations: { readOnlyHint: true },
      },
      async (input) => {
        return toolResultOf(this.links.stats(input));
      },
    );
  }
}
