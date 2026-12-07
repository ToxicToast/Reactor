import type { DiscordEmbedRenderers } from '@toxictoast/shared-webhooks-infrastructure';
import { TWITCH_DISCORD_EMBEDS } from './twitch-discord-embeds.constant.js';

export const WEBHOOK_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  ...TWITCH_DISCORD_EMBEDS,
};
