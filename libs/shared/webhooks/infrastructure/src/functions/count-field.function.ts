import { DISCORD_DATE } from '../constants/index.js';
import type { DiscordEmbedField } from '../interfaces/index.js';

export const countField = (name: string, value: number): DiscordEmbedField => {
  return {
    name,
    value: value.toLocaleString(DISCORD_DATE.LOCALE),
    inline: true,
  };
};
