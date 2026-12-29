import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { IdParamDto } from '../../common/dtos/index.js';
import { pagingOf } from '../../common/functions/index.js';
import {
  AssignClipStreamDto,
  ClipTargetParamDto,
  ListClipsQueryDto,
  RescheduleClipDto,
  UpdateClipTargetsDto,
} from '../../publishing/dtos/index.js';
import type { PublishingGateway } from '../../publishing/publishing.gateway.js';
import {
  ListPostReportsQueryDto,
  PostPatternsQueryDto,
  ReportRefParamDto,
} from '../../reports/dtos/index.js';
import {
  postPatternsRequestOf,
  postReportsRequestOf,
} from '../../reports/functions/index.js';
import type { ReportsGateway } from '../../reports/reports.gateway.js';
import {
  MCP_ANNOTATIONS,
  MCP_ENTITIES,
  MCP_TOOL_ACTIONS,
} from '../constants/index.js';
import { toolNameOf, toolResultOf } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

const {
  PUBLISHER_CLIP,
  REPORT_ACCOUNT,
  REPORT_POST,
  REPORT_PATTERN,
  REPORT_CLIP,
} = MCP_ENTITIES;

/** Clips planen und auswerten; der Upload selbst läuft über die UI oder die API */
export class PublishingTools implements McpTools {
  constructor(
    private readonly publishing: PublishingGateway,
    private readonly reports: ReportsGateway,
  ) {}

  register(server: McpServer): void {
    this.registerClips(server);
    this.registerReports(server);
  }

  private registerClips(server: McpServer): void {
    server.registerTool(
      toolNameOf(PUBLISHER_CLIP, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'List scheduled clips',
        description:
          'Lists the clips scheduled for YouTube, Instagram and TikTok with their targets and status.',
        inputSchema: ListClipsQueryDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.publishing.list(pagingOf(input)));
      },
    );
    server.registerTool(
      toolNameOf(PUBLISHER_CLIP, MCP_TOOL_ACTIONS.GET),
      {
        title: 'Get a scheduled clip',
        description: 'Gets one scheduled clip with its targets.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ id }) => {
        return toolResultOf(this.publishing.get(id));
      },
    );
    server.registerTool(
      toolNameOf(PUBLISHER_CLIP, MCP_TOOL_ACTIONS.RELEASE),
      {
        title: 'Release a clip',
        description: 'Releases a clip for publishing at its scheduled time.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id }) => {
        return toolResultOf(this.publishing.release(id));
      },
    );
    server.registerTool(
      toolNameOf(PUBLISHER_CLIP, MCP_TOOL_ACTIONS.RESCHEDULE),
      {
        title: 'Reschedule a clip',
        description:
          'Moves the publishing time of a clip (publish_at, ISO 8601 date-time).',
        inputSchema: IdParamDto.schema.extend(RescheduleClipDto.schema.shape),
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async (input) => {
        return toolResultOf(this.publishing.reschedule(input));
      },
    );
    server.registerTool(
      toolNameOf(PUBLISHER_CLIP, MCP_TOOL_ACTIONS.UPDATE_TARGETS),
      {
        title: 'Change clip targets',
        description:
          'Replaces the platforms a clip goes to, each with its title and caption.',
        inputSchema: IdParamDto.schema.extend(
          UpdateClipTargetsDto.schema.shape,
        ),
      },
      async (input) => {
        return toolResultOf(this.publishing.updateTargets(input));
      },
    );
    server.registerTool(
      toolNameOf(PUBLISHER_CLIP, MCP_TOOL_ACTIONS.CANCEL),
      {
        title: 'Cancel a clip',
        description:
          'Cancels a scheduled clip; targets not published yet will not be published.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.DESTRUCTIVE,
      },
      async ({ id }) => {
        return toolResultOf(this.publishing.cancel(id));
      },
    );
    server.registerTool(
      toolNameOf(PUBLISHER_CLIP, MCP_TOOL_ACTIONS.RETRY_TARGET),
      {
        title: 'Retry a failed target',
        description: 'Tries a failed platform of a clip again.',
        inputSchema: ClipTargetParamDto.schema,
      },
      async (input) => {
        return toolResultOf(this.publishing.retryTarget(input));
      },
    );
    server.registerTool(
      toolNameOf(PUBLISHER_CLIP, MCP_TOOL_ACTIONS.ASSIGN_STREAM),
      {
        title: 'Assign a stream to a clip',
        description:
          'Links a clip to the Twitch stream it comes from (twitch_stream_id), or unlinks it with null.',
        inputSchema: IdParamDto.schema.extend(AssignClipStreamDto.schema.shape),
        annotations: MCP_ANNOTATIONS.IDEMPOTENT,
      },
      async ({ id, twitch_stream_id }) => {
        return toolResultOf(
          this.publishing.assignStream({
            id,
            twitch_stream_id: twitch_stream_id ?? undefined,
          }),
        );
      },
    );
  }

  private registerReports(server: McpServer): void {
    server.registerTool(
      toolNameOf(REPORT_ACCOUNT, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Social account reports',
        description:
          'Lists the social media accounts with their latest followers, posts and changes.',
        annotations: MCP_ANNOTATIONS.READ,
      },
      async () => {
        return toolResultOf(this.reports.listAccounts());
      },
    );
    server.registerTool(
      toolNameOf(REPORT_ACCOUNT, MCP_TOOL_ACTIONS.TIMELINE),
      {
        title: 'Account history',
        description:
          'The history of one social account (platform and remote_id) over time.',
        inputSchema: ReportRefParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.reports.accountTimeline(input));
      },
    );
    server.registerTool(
      toolNameOf(REPORT_POST, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Social post reports',
        description:
          'Lists social posts with their metrics, optionally filtered by platform, account and publishing time and sorted by a metric in a time window.',
        inputSchema: ListPostReportsQueryDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(
          this.reports.listPosts(postReportsRequestOf(input)),
        );
      },
    );
    server.registerTool(
      toolNameOf(REPORT_POST, MCP_TOOL_ACTIONS.GET),
      {
        title: 'Get a post report',
        description:
          'Gets the metrics history of one social post (platform and remote_id).',
        inputSchema: ReportRefParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.reports.post(input));
      },
    );
    server.registerTool(
      toolNameOf(REPORT_PATTERN, MCP_TOOL_ACTIONS.GET),
      {
        title: 'Posting patterns',
        description:
          'Shows which weekdays and hours perform best for a metric, with the same filters as the post reports.',
        inputSchema: PostPatternsQueryDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(
          this.reports.patterns(postPatternsRequestOf(input)),
        );
      },
    );
    server.registerTool(
      toolNameOf(REPORT_CLIP, MCP_TOOL_ACTIONS.GET),
      {
        title: 'Clip report',
        description: 'Shows how one scheduled clip performed on each platform.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ id }) => {
        return toolResultOf(this.reports.clip(id));
      },
    );
  }
}
