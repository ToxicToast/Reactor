import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { map } from 'rxjs';
import type { AuditGateway } from '../../audit/audit.gateway.js';
import { ListAuditEventsQueryDto } from '../../audit/dtos/index.js';
import {
  auditEventListView,
  auditEventsRequestOf,
} from '../../audit/functions/index.js';
import { IdParamDto } from '../../common/dtos/index.js';
import type { BanGateway } from '../../security/bans/ban.gateway.js';
import { IpParamDto } from '../../security/bans/dtos/index.js';
import {
  CreateWebhookDto,
  UpdateWebhookDto,
  WebhookDeliveriesQueryDto,
} from '../../webhooks/dtos/index.js';
import { webhookDeliveryListView } from '../../webhooks/functions/index.js';
import type { WebhooksGateway } from '../../webhooks/webhooks.gateway.js';
import {
  MCP_ANNOTATIONS,
  MCP_ENTITIES,
  MCP_TOOL_ACTIONS,
} from '../constants/index.js';
import { toolNameOf, toolResultOf } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';
import { McpBanListSchema } from '../schemas/index.js';

const { AUDIT_EVENT, SECURITY_BAN, WEBHOOK, WEBHOOK_DELIVERY } = MCP_ENTITIES;

export class AdminTools implements McpTools {
  constructor(
    private readonly audit: AuditGateway,
    private readonly bans: BanGateway,
    private readonly webhooks: WebhooksGateway,
  ) {}

  register(server: McpServer): void {
    this.registerAudit(server);
    this.registerBans(server);
    this.registerWebhooks(server);
  }

  private registerAudit(server: McpServer): void {
    server.registerTool(
      toolNameOf(AUDIT_EVENT, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Audit log',
        description:
          'Lists the recorded events of all services, filtered by correlation id, actor, aggregate, namespace or time range.',
        inputSchema: ListAuditEventsQueryDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(
          this.audit
            .list(auditEventsRequestOf(input))
            .pipe(map(auditEventListView)),
        );
      },
    );
  }

  private registerBans(server: McpServer): void {
    server.registerTool(
      toolNameOf(SECURITY_BAN, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Banned ip addresses',
        description:
          'Lists ip addresses banned for suspicious requests; active_only false also shows expired bans.',
        inputSchema: McpBanListSchema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.bans.list(input));
      },
    );
    server.registerTool(
      toolNameOf(SECURITY_BAN, MCP_TOOL_ACTIONS.UNBAN),
      {
        title: 'Unban an ip address',
        description: 'Lifts the ban of one ip address (ipv4 or ipv6).',
        inputSchema: IpParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ ip }) => {
        return toolResultOf(this.bans.unban(ip));
      },
    );
  }

  private registerWebhooks(server: McpServer): void {
    server.registerTool(
      toolNameOf(WEBHOOK, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'List webhooks',
        description:
          'Lists the outgoing webhooks with their target, events and whether they are active.',
        annotations: MCP_ANNOTATIONS.READ,
      },
      async () => {
        return toolResultOf(this.webhooks.list());
      },
    );
    server.registerTool(
      toolNameOf(WEBHOOK, MCP_TOOL_ACTIONS.CREATE),
      {
        title: 'Create a webhook',
        description:
          'Creates an outgoing webhook for the given events. The answer contains its signing secret once.',
        inputSchema: CreateWebhookDto.schema,
      },
      async (input) => {
        return toolResultOf(this.webhooks.create(input));
      },
    );
    server.registerTool(
      toolNameOf(WEBHOOK, MCP_TOOL_ACTIONS.UPDATE),
      {
        title: 'Update a webhook',
        description: 'Changes target, events or active flag of a webhook.',
        inputSchema: IdParamDto.schema.extend(UpdateWebhookDto.schema.shape),
      },
      async (input) => {
        return toolResultOf(this.webhooks.update(input));
      },
    );
    server.registerTool(
      toolNameOf(WEBHOOK, MCP_TOOL_ACTIONS.DELETE),
      {
        title: 'Delete a webhook',
        description: 'Deletes a webhook; no more events are sent to it.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.DESTRUCTIVE,
      },
      async ({ id }) => {
        return toolResultOf(this.webhooks.delete(id));
      },
    );
    server.registerTool(
      toolNameOf(WEBHOOK, MCP_TOOL_ACTIONS.ROTATE_SECRET),
      {
        title: 'Rotate webhook secret',
        description:
          'Replaces the signing secret of a webhook; the receiver must be updated with the new one from the answer.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.DESTRUCTIVE,
      },
      async ({ id }) => {
        return toolResultOf(this.webhooks.rotateSecret(id));
      },
    );
    server.registerTool(
      toolNameOf(WEBHOOK_DELIVERY, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Webhook deliveries',
        description:
          'Lists the deliveries of one webhook (id = webhook id) with status and response, optionally only one status.',
        inputSchema: IdParamDto.schema.extend(
          WebhookDeliveriesQueryDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ id, ...query }) => {
        return toolResultOf(
          this.webhooks
            .listDeliveries({ webhook_id: id, ...query })
            .pipe(map(webhookDeliveryListView)),
        );
      },
    );
  }
}
