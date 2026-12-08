import type { YouTubeChannelEvents } from '@toxictoast/contracts-events';
import { eventKey } from '@toxictoast/shared-kernel';
import {
  discordEmbed,
  type DiscordEmbedRenderers,
} from '@toxictoast/shared-webhooks-infrastructure';
import { PLATFORM_LABELS } from '../constants/platform-labels.constant.js';
import { SERVICE_DISCORD_COLORS } from '../constants/service-discord-colors.constant.js';

/** YouTube, Instagram und TikTok melden Verbinden, Trennen und Widerruf gleich; nur Topic und Namensfeld unterscheiden sich. */
export const accountEmbeds = (
  topic: string,
  events: typeof YouTubeChannelEvents,
  platform: string,
  nameKey: string,
): DiscordEmbedRenderers => {
  const label = PLATFORM_LABELS[platform] ?? platform;
  return {
    [eventKey(topic, events.CONNECTED)]: discordEmbed(
      SERVICE_DISCORD_COLORS.ACCOUNT,
      (payload) => {
        return { title: `✅ ${label} verbunden: ${payload.string(nameKey)}` };
      },
    ),
    [eventKey(topic, events.DISCONNECTED)]: discordEmbed(
      SERVICE_DISCORD_COLORS.ACCOUNT,
      (payload) => {
        return { title: `🔌 ${label} getrennt: ${payload.string(nameKey)}` };
      },
    ),
    [eventKey(topic, events.REVOKED)]: discordEmbed(
      SERVICE_DISCORD_COLORS.ACCOUNT,
      (payload) => {
        return {
          title: `⛔ ${label}-Zugriff widerrufen: ${payload.string(nameKey)}`,
          description:
            'Bitte neu verbinden, sonst stoppen Abgleich und Veröffentlichung.',
        };
      },
    ),
  };
};
