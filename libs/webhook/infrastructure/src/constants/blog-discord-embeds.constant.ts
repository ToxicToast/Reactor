import {
  BlogCommentEvents,
  BlogPostEvents,
  BlogTopics,
} from '@toxictoast/contracts-events';
import { eventKey } from '@toxictoast/shared-kernel';
import {
  discordEmbed,
  optionalText,
  type DiscordEmbedRenderers,
} from '@toxictoast/shared-webhooks-infrastructure';
import { commentEmbed } from '../functions/index.js';
import { SERVICE_DISCORD_COLORS } from './service-discord-colors.constant.js';

export const BLOG_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  // ── Beiträge ──────────────────────────────────
  [eventKey(BlogTopics.POST, BlogPostEvents.PUBLISHED)]: discordEmbed(
    SERVICE_DISCORD_COLORS.BLOG,
    (payload) => {
      return {
        title: `📝 Neuer Beitrag: ${payload.string('title')}`,
        description: optionalText(payload.nullableString('excerpt') ?? ''),
        fields: [
          {
            name: 'Lesezeit',
            value: `${payload.number('reading_time')} min`,
            inline: true,
          },
        ],
      };
    },
  ),
  [eventKey(BlogTopics.POST, BlogPostEvents.ARCHIVED)]: discordEmbed(
    SERVICE_DISCORD_COLORS.BLOG,
    (payload) => {
      return { title: `🗄️ Beitrag archiviert: ${payload.string('title')}` };
    },
  ),

  // ── Kommentare ────────────────────────────────
  [eventKey(BlogTopics.COMMENT, BlogCommentEvents.CREATED)]:
    commentEmbed('💬 Neuer Kommentar'),
  [eventKey(BlogTopics.COMMENT, BlogCommentEvents.MARKED_FOR_REVIEW)]:
    commentEmbed('👀 Kommentar wartet auf Freigabe'),
  [eventKey(BlogTopics.COMMENT, BlogCommentEvents.MARKED_AS_SPAM)]:
    commentEmbed('🚫 Kommentar als Spam markiert'),
  [eventKey(BlogTopics.COMMENT, BlogCommentEvents.MARKED_AS_HATE)]:
    commentEmbed('☣️ Kommentar als Hass markiert'),
};
