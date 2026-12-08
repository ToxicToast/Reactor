import {
  PublisherClipEvents,
  PublisherTopics,
} from '@toxictoast/contracts-events';
import { eventKey } from '@toxictoast/shared-kernel';
import type { DiscordEmbedRenderers } from '@toxictoast/shared-webhooks-infrastructure';
import { clipEmbed } from '../functions/index.js';

export const PUBLISHER_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  [eventKey(PublisherTopics.CLIP, PublisherClipEvents.TARGET_PUBLISHED)]:
    clipEmbed('📤 Clip veröffentlicht'),
  [eventKey(PublisherTopics.CLIP, PublisherClipEvents.TARGET_FAILED)]:
    clipEmbed('⚠️ Veröffentlichung fehlgeschlagen'),
  [eventKey(PublisherTopics.CLIP, PublisherClipEvents.TARGET_LINKED)]:
    clipEmbed('🔗 Clip mit Beitrag verknüpft'),
};
