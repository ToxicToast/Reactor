import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { WebhookDeliverySchema } from './webhook-delivery.schema.js';

export class WebhookDeliveryListResponseDto extends createZodDto(
  z.object({ deliveries: z.array(WebhookDeliverySchema) }),
) {}
