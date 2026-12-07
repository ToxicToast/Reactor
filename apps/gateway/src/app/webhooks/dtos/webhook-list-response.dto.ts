import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { WebhookSchema } from './webhook.schema.js';

export class WebhookListResponseDto extends createZodDto(
  z.object({ webhooks: z.array(WebhookSchema) }),
) {}
