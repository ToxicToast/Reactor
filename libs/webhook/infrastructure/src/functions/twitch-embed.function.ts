import type { PayloadReader } from '@toxictoast/shared-kernel';
import {
  discordEmbed,
  type DiscordEmbed,
  type DiscordEmbedRenderer,
} from '@toxictoast/shared-webhooks-infrastructure';
import { TWITCH_DISCORD } from '../constants/twitch-discord.constant.js';

/** Jedes Twitch-Embed ist lila. */
export const twitchEmbed = (
  render: (payload: PayloadReader) => DiscordEmbed,
): DiscordEmbedRenderer => {
  return discordEmbed(TWITCH_DISCORD.COLOR, render);
};
