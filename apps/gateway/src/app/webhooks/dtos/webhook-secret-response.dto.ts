import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { WebhookSchema } from './webhook.schema.js';

/** Das Secret gibt es nur bei Create und Rotate, danach nie wieder. */
export class WebhookSecretResponseDto extends createZodDto(
  z.object({ webhook: WebhookSchema, secret: z.string() }),
) {}
