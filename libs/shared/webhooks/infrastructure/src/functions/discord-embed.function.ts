import { PayloadReader } from '@toxictoast/shared-kernel';
import type { DiscordEmbed } from '../interfaces/index.js';
import type { DiscordEmbedRenderer } from '../types/index.js';

/** Liest den Payload und färbt das Embed in der Farbe des Service. */
export const discordEmbed = (
  color: number,
  render: (payload: PayloadReader) => DiscordEmbed,
): DiscordEmbedRenderer => {
  return (delivery) => {
    return {
      color,
      ...render(new PayloadReader(delivery.payload)),
    };
  };
};
