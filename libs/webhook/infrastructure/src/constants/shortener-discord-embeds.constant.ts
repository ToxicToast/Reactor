import {
  ShortenerLinkEvents,
  ShortenerTopics,
} from '@toxictoast/contracts-events';
import { eventKey } from '@toxictoast/shared-kernel';
import {
  discordEmbed,
  optionalText,
  type DiscordEmbedRenderers,
} from '@toxictoast/shared-webhooks-infrastructure';
import { SERVICE_DISCORD_COLORS } from './service-discord-colors.constant.js';

export const SHORTENER_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  [eventKey(ShortenerTopics.LINK, ShortenerLinkEvents.CREATED)]: discordEmbed(
    SERVICE_DISCORD_COLORS.SHORTENER,
    (payload) => {
      return {
        title: '🔗 Neuer Kurzlink',
        url: payload.string('target_url'),
        description: optionalText(payload.nullableString('description') ?? ''),
        fields: [
          { name: 'Ziel', value: payload.string('target_url'), inline: false },
        ],
      };
    },
  ),
};
