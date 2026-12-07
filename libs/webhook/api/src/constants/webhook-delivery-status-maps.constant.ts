import { WebhookDeliveryStatus as WebhookDeliveryStatusProto } from '@toxictoast/contracts-grpc';
import type { Nullable } from '@toxictoast/shared-types';
import {
  WebhookDeliveryStatus,
  type WebhookDeliveryStatusValue,
} from '@toxictoast/shared-webhooks-domain';

export const WEBHOOK_DELIVERY_STATUS_TO_PROTO: Readonly<
  Record<WebhookDeliveryStatusValue, WebhookDeliveryStatusProto>
> = {
  [WebhookDeliveryStatus.PENDING]:
    WebhookDeliveryStatusProto.WEBHOOK_DELIVERY_STATUS_PENDING,
  [WebhookDeliveryStatus.DELIVERED]:
    WebhookDeliveryStatusProto.WEBHOOK_DELIVERY_STATUS_DELIVERED,
  [WebhookDeliveryStatus.FAILED]:
    WebhookDeliveryStatusProto.WEBHOOK_DELIVERY_STATUS_FAILED,
};

export const WEBHOOK_DELIVERY_STATUS_FROM_PROTO = {
  [WebhookDeliveryStatusProto.WEBHOOK_DELIVERY_STATUS_UNSPECIFIED]: null,
  ...Object.fromEntries(
    Object.entries(WEBHOOK_DELIVERY_STATUS_TO_PROTO).map(([status, proto]) => {
      return [proto, status];
    }),
  ),
} as Readonly<
  Record<WebhookDeliveryStatusProto, Nullable<WebhookDeliveryStatusValue>>
>;
