import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { CreateWebhookBodySchema } from './create-webhook-body.schema.js';

export class UpdateWebhookDto extends createZodDto(
  CreateWebhookBodySchema.extend({ active: z.boolean() }),
) {}
