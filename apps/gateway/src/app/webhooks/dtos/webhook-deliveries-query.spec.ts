import { WebhookDeliveryStatus } from '@toxictoast/contracts-grpc';
import { WebhookDeliveriesQueryDto } from './webhook-deliveries-query.dto.js';

describe('WebhookDeliveriesQueryDto', () => {
  it('translates delivery statuses', () => {
    expect(
      WebhookDeliveriesQueryDto.schema.parse({ status: 'failed' }),
    ).toEqual({
      status: WebhookDeliveryStatus.WEBHOOK_DELIVERY_STATUS_FAILED,
    });
  });
});
