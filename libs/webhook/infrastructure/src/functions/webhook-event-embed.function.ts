import {
  discordEmbed,
  optionalText,
  type DiscordEmbedRenderer,
} from '@toxictoast/shared-webhooks-infrastructure';
import { SERVICE_DISCORD_COLORS } from '../constants/service-discord-colors.constant.js';

/** Die URL steht nicht im Event; sie ist verschlüsselt und bleibt im Service. */
export const webhookEventEmbed = (title: string): DiscordEmbedRenderer => {
  return discordEmbed(SERVICE_DISCORD_COLORS.WEBHOOK, (payload) => {
    return {
      title,
      description: optionalText(payload.nullableString('description') ?? ''),
      fields: [
        {
          name: 'Events',
          value: payload.stringList('events').join(', '),
          inline: false,
        },
        { name: 'Format', value: payload.string('format'), inline: true },
      ],
    };
  });
};
