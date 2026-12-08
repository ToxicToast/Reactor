import { SecurityIpEvents, SecurityTopics } from '@toxictoast/contracts-events';
import { eventKey } from '@toxictoast/shared-kernel';
import {
  countField,
  discordEmbed,
  formatDateTime,
  type DiscordEmbedRenderers,
} from '@toxictoast/shared-webhooks-infrastructure';
import { SERVICE_DISCORD_COLORS } from './service-discord-colors.constant.js';

export const SECURITY_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  [eventKey(SecurityTopics.IP, SecurityIpEvents.BANNED)]: discordEmbed(
    SERVICE_DISCORD_COLORS.SECURITY,
    (payload) => {
      return {
        title: `🔨 IP gesperrt: ${payload.string('ip')}`,
        fields: [
          countField('Stufe', payload.number('level')),
          countField('Fehlversuche', payload.number('failed_attempts')),
          {
            name: 'Gesperrt bis',
            value: formatDateTime(payload.date('banned_until')),
            inline: true,
          },
        ],
      };
    },
  ),
  [eventKey(SecurityTopics.IP, SecurityIpEvents.UNBANNED)]: discordEmbed(
    SERVICE_DISCORD_COLORS.SECURITY,
    (payload) => {
      return {
        title: `🔓 IP entsperrt: ${payload.string('ip')}`,
        fields: [
          {
            name: 'Aufgehoben von',
            value: payload.nullableString('lifted_by') ?? 'automatisch',
            inline: true,
          },
        ],
      };
    },
  ),
};
