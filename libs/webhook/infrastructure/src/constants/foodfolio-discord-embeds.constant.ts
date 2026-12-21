import {
  FoodfolioItemDetailEvents,
  FoodfolioTopics,
} from '@toxictoast/contracts-events';
import { eventKey } from '@toxictoast/shared-kernel';
import {
  discordEmbed,
  formatDate,
  type DiscordEmbedRenderers,
} from '@toxictoast/shared-webhooks-infrastructure';
import { SERVICE_DISCORD_COLORS } from './service-discord-colors.constant.js';

export const FOODFOLIO_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  [eventKey(FoodfolioTopics.ITEM_DETAIL, FoodfolioItemDetailEvents.EXPIRING)]:
    discordEmbed(SERVICE_DISCORD_COLORS.FOODFOLIO, (payload) => {
      return {
        title: `⏰ Läuft bald ab: ${payload.string('item_title')}`,
        description: payload.string('variant_title'),
        fields: [
          {
            name: 'Ablaufdatum',
            value: formatDate(payload.date('expires_at')),
            inline: true,
          },
          {
            name: 'Lagerort',
            value: payload.string('location_title'),
            inline: true,
          },
        ],
      };
    }),
  [eventKey(FoodfolioTopics.ITEM_DETAIL, FoodfolioItemDetailEvents.EXPIRED)]:
    discordEmbed(SERVICE_DISCORD_COLORS.FOODFOLIO, (payload) => {
      return {
        title: `🗑️ Abgelaufen: ${payload.string('item_title')}`,
        description: payload.string('variant_title'),
        fields: [
          {
            name: 'Abgelaufen am',
            value: formatDate(payload.date('expires_at')),
            inline: true,
          },
          {
            name: 'Lagerort',
            value: payload.string('location_title'),
            inline: true,
          },
        ],
      };
    }),
};
