import { createZodDto } from 'nestjs-zod';
import { CreateWebhookBodySchema } from './create-webhook-body.schema.js';

export class CreateWebhookDto extends createZodDto(CreateWebhookBodySchema) {}
