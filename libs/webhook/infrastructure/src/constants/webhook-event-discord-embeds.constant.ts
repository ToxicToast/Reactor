import { WebhookEvents, WebhookTopics } from '@toxictoast/contracts-events';
import { eventKey } from '@toxictoast/shared-kernel';
import type { DiscordEmbedRenderers } from '@toxictoast/shared-webhooks-infrastructure';
import { webhookEventEmbed } from '../functions/index.js';

export const WEBHOOK_EVENT_DISCORD_EMBEDS: DiscordEmbedRenderers = {
  [eventKey(WebhookTopics.WEBHOOK, WebhookEvents.CREATED)]: webhookEventEmbed(
    '🪝 Webhook angelegt',
  ),
  [eventKey(WebhookTopics.WEBHOOK, WebhookEvents.DELETED)]: webhookEventEmbed(
    '🗑️ Webhook gelöscht',
  ),
  [eventKey(WebhookTopics.WEBHOOK, WebhookEvents.SECRET_ROTATED)]:
    webhookEventEmbed('🔑 Webhook-Secret erneuert'),
};
