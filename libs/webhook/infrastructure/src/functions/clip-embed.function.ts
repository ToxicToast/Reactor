import {
  discordEmbed,
  type DiscordEmbedRenderer,
} from '@toxictoast/shared-webhooks-infrastructure';
import { SERVICE_DISCORD_COLORS } from '../constants/service-discord-colors.constant.js';
import { clipTargetField } from './clip-target-field.function.js';

/** Das Event nennt das betroffene Ziel nicht, deshalb stehen alle Ziele des Clips im Embed. */
export const clipEmbed = (title: string): DiscordEmbedRenderer => {
  return discordEmbed(SERVICE_DISCORD_COLORS.PUBLISHER, (payload) => {
    return {
      title: `${title}: ${payload.string('filename')}`,
      fields: payload.list('targets').map(clipTargetField),
    };
  });
};
