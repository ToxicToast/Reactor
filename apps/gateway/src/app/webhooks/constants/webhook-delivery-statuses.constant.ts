import { WebhookDeliveryStatus } from '@toxictoast/contracts-grpc';
import { enumNames } from '../../common/functions/index.js';

export const WEBHOOK_DELIVERY_STATUS_QUERY = {
  pending: WebhookDeliveryStatus.WEBHOOK_DELIVERY_STATUS_PENDING,
  delivered: WebhookDeliveryStatus.WEBHOOK_DELIVERY_STATUS_DELIVERED,
  failed: WebhookDeliveryStatus.WEBHOOK_DELIVERY_STATUS_FAILED,
} as const;

export const WEBHOOK_DELIVERY_STATUS_NAMES = enumNames(
  WEBHOOK_DELIVERY_STATUS_QUERY,
);
