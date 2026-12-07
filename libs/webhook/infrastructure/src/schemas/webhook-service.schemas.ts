import { OutboxSchema } from '@toxictoast/shared-persistence';
import { webhookSchemas } from '@toxictoast/shared-webhooks-infrastructure';

export const webhookServiceSchemas = [OutboxSchema, ...webhookSchemas];
