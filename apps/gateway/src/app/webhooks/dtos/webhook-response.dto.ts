import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { WebhookSchema } from './webhook.schema.js';

export class WebhookResponseDto extends createZodDto(
  z.object({ webhook: WebhookSchema }),
) {}
