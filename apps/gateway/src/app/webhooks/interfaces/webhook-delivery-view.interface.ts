import type { WebhookDelivery } from '@toxictoast/contracts-grpc';

export interface WebhookDeliveryView extends Omit<WebhookDelivery, 'status'> {
  readonly status: string;
}
