import type { DiscordEmbedRenderers } from '@toxictoast/shared-webhooks-infrastructure';
import { ACCOUNT_DISCORD_EMBEDS } from './account-discord-embeds.constant.js';
import { BLOG_DISCORD_EMBEDS } from './blog-discord-embeds.constant.js';
import { FOODFOLIO_DISCORD_EMBEDS } from './foodfolio-discord-embeds.constant.js';
import { PUBLISHER_DISCORD_EMBEDS } from './publisher-discord-embeds.constant.js';
import { SECURITY_DISCORD_EMBEDS } from './security-discord-embeds.constant.js';
import { SHORTENER_DISCORD_EMBEDS } from './shortener-discord-embeds.constant.js';
import { TWITCH_DISCORD_EMBEDS } from './twitch-discord-embeds.constant.js';
import { WEBHOOK_EVENT_DISCORD_EMBEDS } from './webhook-event-discord-embeds.constant.js';

export const WEBHOOK_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  ...TWITCH_DISCORD_EMBEDS,
  ...BLOG_DISCORD_EMBEDS,
  ...PUBLISHER_DISCORD_EMBEDS,
  ...ACCOUNT_DISCORD_EMBEDS,
  ...SECURITY_DISCORD_EMBEDS,
  ...SHORTENER_DISCORD_EMBEDS,
  ...FOODFOLIO_DISCORD_EMBEDS,
  ...WEBHOOK_EVENT_DISCORD_EMBEDS,
};
