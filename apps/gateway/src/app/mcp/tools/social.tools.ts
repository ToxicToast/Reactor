import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { InstagramGateway } from '../../instagram/instagram.gateway.js';
import type { TikTokGateway } from '../../tiktok/tiktok.gateway.js';
import type { YouTubeGateway } from '../../youtube/youtube.gateway.js';
import { MCP_ENTITIES } from '../constants/index.js';
import { registerConnectionTools } from '../functions/index.js';
import type { McpTools } from '../interfaces/index.js';

export class SocialTools implements McpTools {
  constructor(
    private readonly youtube: YouTubeGateway,
    private readonly instagram: InstagramGateway,
    private readonly tiktok: TikTokGateway,
  ) {}

  register(server: McpServer): void {
    registerConnectionTools(server, MCP_ENTITIES.YOUTUBE_CHANNEL, {
      list: () => this.youtube.listChannels(),
      disconnect: (id) => this.youtube.disconnectChannel(id),
    });
    registerConnectionTools(server, MCP_ENTITIES.INSTAGRAM_ACCOUNT, {
      list: () => this.instagram.listAccounts(),
      disconnect: (id) => this.instagram.disconnectAccount(id),
    });
    registerConnectionTools(server, MCP_ENTITIES.TIKTOK_ACCOUNT, {
      list: () => this.tiktok.listAccounts(),
      disconnect: (id) => this.tiktok.disconnectAccount(id),
    });
  }
}
