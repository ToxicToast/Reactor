import type { ListWebhookDeliveriesResponse } from '@toxictoast/contracts-grpc';
import type { WebhookDeliveryView } from '../interfaces/index.js';
import { webhookDeliveryView } from './webhook-delivery-view.function.js';

export const webhookDeliveryListView = (
  response: ListWebhookDeliveriesResponse,
): { deliveries: Array<WebhookDeliveryView> } => {
  return { deliveries: response.deliveries.map(webhookDeliveryView) };
};
