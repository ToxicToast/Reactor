import {
  InstagramAccountEvents,
  InstagramTopics,
  SocialPlatforms,
  SocialPostEvents,
  SocialTopics,
  TikTokAccountEvents,
  TikTokTopics,
  YouTubeChannelEvents,
  YouTubeTopics,
} from '@toxictoast/contracts-events';
import { eventKey } from '@toxictoast/shared-kernel';
import {
  discordEmbed,
  type DiscordEmbedRenderers,
} from '@toxictoast/shared-webhooks-infrastructure';
import { accountEmbeds } from '../functions/index.js';
import { PLATFORM_LABELS } from './platform-labels.constant.js';
import { SERVICE_DISCORD_COLORS } from './service-discord-colors.constant.js';

export const ACCOUNT_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  ...accountEmbeds(
    YouTubeTopics.CHANNEL,
    YouTubeChannelEvents,
    SocialPlatforms.YOUTUBE,
    'title',
  ),
  ...accountEmbeds(
    InstagramTopics.ACCOUNT,
    InstagramAccountEvents,
    SocialPlatforms.INSTAGRAM,
    'username',
  ),
  ...accountEmbeds(
    TikTokTopics.ACCOUNT,
    TikTokAccountEvents,
    SocialPlatforms.TIKTOK,
    'username',
  ),
  [eventKey(SocialTopics.POST, SocialPostEvents.CHECK_FAILED)]: discordEmbed(
    SERVICE_DISCORD_COLORS.ACCOUNT,
    (payload) => {
      const platform = payload.string('platform');
      return {
        title: `⚠️ ${PLATFORM_LABELS[platform] ?? platform}-Beitrag nicht abrufbar`,
        description: payload.string('error'),
        fields: [
          { name: 'Beitrag', value: payload.string('remote_id'), inline: true },
        ],
      };
    },
  ),
};
