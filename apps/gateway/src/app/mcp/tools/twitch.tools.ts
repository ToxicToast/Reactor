import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { map } from 'rxjs';
import { IdParamDto, RangeSchema } from '../../common/dtos/index.js';
import { AddTwitchFriendDto } from '../../twitch/dtos/index.js';
import {
  ChannelIdParamDto,
  ClipQueryDto,
  FollowQueryDto,
  LeaderboardQueryDto,
  TimelineQueryDto,
  TwitchPagedRangeQueryDto,
  VideoQueryDto,
} from '../../twitch/service/dtos/index.js';
import {
  chatMessageListView,
  chatMessagesRequestOf,
  followsRequestOf,
  videoListView,
} from '../../twitch/service/functions/index.js';
import type { TwitchServiceGateway } from '../../twitch/service/twitch-service.gateway.js';
import type { TwitchGateway } from '../../twitch/twitch.gateway.js';
import {
  MCP_ANNOTATIONS,
  MCP_ENTITIES,
  MCP_TOOL_ACTIONS,
} from '../constants/index.js';
import {
  registerConnectionTools,
  toolNameOf,
  toolResultOf,
} from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';
import { McpChatQuerySchema } from '../schemas/index.js';

const {
  TWITCH_CHANNEL,
  TWITCH_FRIEND,
  TWITCH_CHAT,
  TWITCH_FOLLOW,
  TWITCH_CLIP,
  TWITCH_VIDEO,
  TWITCH_STATS_CHANNEL,
  TWITCH_STREAM,
  TWITCH_LEADERBOARD,
  TWITCH_TIMELINE,
  TWITCH_REWARD,
  TWITCH_POLL,
} = MCP_ENTITIES;

export class TwitchTools implements McpTools {
  constructor(
    private readonly bot: TwitchGateway,
    private readonly twitch: TwitchServiceGateway,
  ) {}

  register(server: McpServer): void {
    this.registerBot(server);
    this.registerChannelData(server);
    this.registerStats(server);
  }

  private registerBot(server: McpServer): void {
    registerConnectionTools(server, TWITCH_CHANNEL, {
      list: () => this.bot.listChannels(),
      disconnect: (id) => this.bot.disconnectChannel(id),
    });
    server.registerTool(
      toolNameOf(TWITCH_FRIEND, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'List friendly channels',
        description:
          'Lists the friendly Twitch channels the bot gives shoutouts to.',
        annotations: MCP_ANNOTATIONS.READ,
      },
      async () => {
        return toolResultOf(this.bot.listFriends());
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_FRIEND, MCP_TOOL_ACTIONS.ADD),
      {
        title: 'Add a friendly channel',
        description: 'Adds a Twitch channel by its login name to the friends.',
        inputSchema: AddTwitchFriendDto.schema,
      },
      async ({ login }) => {
        return toolResultOf(this.bot.addFriend(login));
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_FRIEND, MCP_TOOL_ACTIONS.REMOVE),
      {
        title: 'Remove a friendly channel',
        description: 'Removes a Twitch channel from the friends.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.DESTRUCTIVE,
      },
      async ({ id }) => {
        return toolResultOf(this.bot.removeFriend(id));
      },
    );
  }

  private registerChannelData(server: McpServer): void {
    server.registerTool(
      toolNameOf(TWITCH_CHAT, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Twitch chat history',
        description:
          'Lists chat messages of a channel, optionally of one user, one stream (session_id), a time range or containing a search text (q).',
        inputSchema: ChannelIdParamDto.schema.extend(McpChatQuerySchema.shape),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ channel_id, ...query }) => {
        return toolResultOf(
          this.twitch
            .listChatMessages(chatMessagesRequestOf(channel_id, query))
            .pipe(map(chatMessageListView)),
        );
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_FOLLOW, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Twitch follows',
        description:
          'Lists the follows of a channel, optionally of one user or only follows or unfollows.',
        inputSchema: ChannelIdParamDto.schema.extend(
          FollowQueryDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ channel_id, ...query }) => {
        return toolResultOf(
          this.twitch.listFollows(followsRequestOf(channel_id, query)),
        );
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_CLIP, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Twitch clips',
        description: 'Lists the clips of a channel, optionally of one VOD.',
        inputSchema: ChannelIdParamDto.schema.extend(ClipQueryDto.schema.shape),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.twitch.listClips(input));
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_VIDEO, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Twitch videos',
        description:
          'Lists the videos (VODs, highlights, uploads) of a channel, optionally of one type or one stream.',
        inputSchema: ChannelIdParamDto.schema.extend(
          VideoQueryDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(
          this.twitch.listVideos(input).pipe(map(videoListView)),
        );
      },
    );
  }

  private registerStats(server: McpServer): void {
    server.registerTool(
      toolNameOf(TWITCH_STATS_CHANNEL, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Tracked Twitch channels',
        description:
          'Lists the Twitch channels with tracked statistics and whether they are live. Use their channel_id for the other Twitch tools.',
        annotations: MCP_ANNOTATIONS.READ,
      },
      async () => {
        return toolResultOf(this.twitch.listChannels());
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_STREAM, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Twitch streams',
        description:
          'Lists the streams (sessions) of a channel with viewers, followers and duration, optionally in a time range.',
        inputSchema: ChannelIdParamDto.schema.extend(
          TwitchPagedRangeQueryDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.twitch.listSessions(input));
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_STREAM, MCP_TOOL_ACTIONS.GET),
      {
        title: 'Get a Twitch stream',
        description: 'Gets one stream (session) with its statistics.',
        inputSchema: IdParamDto.schema,
        annotations: MCP_ANNOTATIONS.READ,
      },
      async ({ id }) => {
        return toolResultOf(this.twitch.getSession(id));
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_LEADERBOARD, MCP_TOOL_ACTIONS.GET),
      {
        title: 'Twitch viewer leaderboard',
        description:
          'Ranks the viewers of a channel by one metric, optionally in a time range.',
        inputSchema: ChannelIdParamDto.schema.extend(
          LeaderboardQueryDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.twitch.getLeaderboard(input));
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_TIMELINE, MCP_TOOL_ACTIONS.GET),
      {
        title: 'Twitch metric timeline',
        description:
          'One metric of a channel over time in buckets of the given interval between from and to (ISO 8601 date-times).',
        inputSchema: ChannelIdParamDto.schema.extend(
          TimelineQueryDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.twitch.getTimeline(input));
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_REWARD, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Channel point rewards',
        description:
          'Lists the channel point rewards of a channel with how often they were redeemed, optionally in a time range.',
        inputSchema: ChannelIdParamDto.schema.extend(RangeSchema.shape),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.twitch.listRewards(input));
      },
    );
    server.registerTool(
      toolNameOf(TWITCH_POLL, MCP_TOOL_ACTIONS.LIST),
      {
        title: 'Twitch polls',
        description:
          'Lists the polls of a channel with their choices and votes, optionally in a time range.',
        inputSchema: ChannelIdParamDto.schema.extend(
          TwitchPagedRangeQueryDto.schema.shape,
        ),
        annotations: MCP_ANNOTATIONS.READ,
      },
      async (input) => {
        return toolResultOf(this.twitch.listPolls(input));
      },
    );
  }
}
