import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { of } from 'rxjs';
import type { AuditGateway } from '../../audit/audit.gateway.js';
import type { InstagramGateway } from '../../instagram/instagram.gateway.js';
import type { PublishingGateway } from '../../publishing/publishing.gateway.js';
import type { ReportsGateway } from '../../reports/reports.gateway.js';
import type { BanGateway } from '../../security/bans/ban.gateway.js';
import type { TikTokGateway } from '../../tiktok/tiktok.gateway.js';
import type { TwitchServiceGateway } from '../../twitch/service/twitch-service.gateway.js';
import type { TwitchGateway } from '../../twitch/twitch.gateway.js';
import type { WebhooksGateway } from '../../webhooks/webhooks.gateway.js';
import type { YouTubeGateway } from '../../youtube/youtube.gateway.js';
import { MCP_ENTITIES, MCP_TOOL_ACTIONS } from '../constants/index.js';
import { toolNameOf } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';
import { AdminTools } from './admin.tools.js';
import { PublishingTools } from './publishing.tools.js';
import { SocialTools } from './social.tools.js';
import { TwitchTools } from './twitch.tools.js';

type Handler = (input: Record<string, unknown>) => Promise<CallToolResult>;

const handlersOf = (tools: McpTools): Map<string, Handler> => {
  const handlers = new Map<string, Handler>();
  tools.register({
    registerTool: (name: string, _config: unknown, handler: Handler) => {
      handlers.set(name, handler);
    },
  } as unknown as McpServer);
  return handlers;
};

describe('Twitch, social and admin tools', () => {
  it('registers every tool-able endpoint', () => {
    expect(
      handlersOf(
        new TwitchTools({} as TwitchGateway, {} as TwitchServiceGateway),
      ).size,
    ).toBe(16);
    expect(
      handlersOf(
        new SocialTools(
          {} as YouTubeGateway,
          {} as InstagramGateway,
          {} as TikTokGateway,
        ),
      ).size,
    ).toBe(6);
    expect(
      handlersOf(
        new PublishingTools({} as PublishingGateway, {} as ReportsGateway),
      ).size,
    ).toBe(14);
    expect(
      handlersOf(
        new AdminTools(
          {} as AuditGateway,
          {} as BanGateway,
          {} as WebhooksGateway,
        ),
      ).size,
    ).toBe(9);
  });

  it('disconnects a youtube channel through the connection tools', async () => {
    const youtube = {
      disconnectChannel: jest.fn().mockReturnValue(of({ channel: {} })),
    };
    const handlers = handlersOf(
      new SocialTools(
        youtube as unknown as YouTubeGateway,
        {} as InstagramGateway,
        {} as TikTokGateway,
      ),
    );

    await (
      handlers.get(
        toolNameOf(MCP_ENTITIES.YOUTUBE_CHANNEL, MCP_TOOL_ACTIONS.DISCONNECT),
      ) as Handler
    )({ id: 'c-1' });

    expect(youtube.disconnectChannel).toHaveBeenCalledWith('c-1');
  });

  it('maps the chat search text to the query field', async () => {
    const twitch = {
      listChatMessages: jest.fn().mockReturnValue(of({ messages: [] })),
    };
    const handlers = handlersOf(
      new TwitchTools(
        {} as TwitchGateway,
        twitch as unknown as TwitchServiceGateway,
      ),
    );

    await (
      handlers.get(
        toolNameOf(MCP_ENTITIES.TWITCH_CHAT, MCP_TOOL_ACTIONS.LIST),
      ) as Handler
    )({ channel_id: '123', q: 'hallo', include_deleted: false });

    expect(twitch.listChatMessages).toHaveBeenCalledWith(
      expect.objectContaining({ channel_id: '123', query: 'hallo' }),
    );
  });
});
