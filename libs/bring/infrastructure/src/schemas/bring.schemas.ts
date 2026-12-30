import { OutboxSchema } from '@toxictoast/shared-persistence';
import { BringLinkSchema } from './bring-link.schema.js';

export const bringSchemas = [BringLinkSchema, OutboxSchema];
