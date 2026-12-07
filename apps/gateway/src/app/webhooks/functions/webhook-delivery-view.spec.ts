import { WebhookDeliveryStatus } from '@toxictoast/contracts-grpc';
import { webhookDeliveryView } from './webhook-delivery-view.function.js';

describe('webhookDeliveryView', () => {
  it('names the delivery status', () => {
    const view = webhookDeliveryView({
      id: 'delivery-1',
      webhook_id: 'webhook-1',
      event_key: 'blog.post.published',
      event_id: 'event-1',
      status: WebhookDeliveryStatus.WEBHOOK_DELIVERY_STATUS_FAILED,
      attempts: 8,
      created_at: '2026-12-07T18:00:00.000Z',
    });

    expect(view.status).toBe('failed');
    expect(view.attempts).toBe(8);
  });
});
