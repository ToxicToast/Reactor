import { eventKey, readPayload, type Result } from '@toxictoast/shared-kernel';
import type { WebhookEvent } from '@toxictoast/shared-webhooks-application';

/** Der Event-Key ist derselbe, den die Muster der Webhooks treffen: <namespace>.<name> */
export const webhookEventOf = (event: unknown): Result<WebhookEvent> => {
  return readPayload(event, (reader) => {
    return {
      event_id: reader.uuid('event_id'),
      event_key: eventKey(
        reader.string('event_namespace'),
        reader.string('event_name'),
      ),
      occurred_at: reader.date('occurred_at'),
      payload: reader.record('payload').object,
    };
  });
};
