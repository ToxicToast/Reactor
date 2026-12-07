import {
  DISCORD,
  discordEmbed,
  type DiscordEmbedRenderer,
} from '@toxictoast/shared-webhooks-infrastructure';
import { SERVICE_DISCORD_COLORS } from '../constants/service-discord-colors.constant.js';

/** Alle Kommentar-Embeds zeigen den Text und die Notiz der Moderation. */
export const commentEmbed = (title: string): DiscordEmbedRenderer => {
  return discordEmbed(SERVICE_DISCORD_COLORS.BLOG, (payload) => {
    return {
      title,
      description: payload.string('content'),
      fields: [
        {
          name: 'Notiz der Moderation',
          value:
            payload.nullableString('moderation_note') ?? DISCORD.EMPTY_VALUE,
          inline: false,
        },
      ],
    };
  });
};
