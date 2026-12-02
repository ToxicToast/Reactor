import { OutboxSchema } from '@toxictoast/shared-persistence';
import { InstagramAccountSchema } from './instagram-account.schema.js';
import { InstagramTokenSchema } from './instagram-token.schema.js';

export const instagramSchemas = [
  InstagramAccountSchema,
  InstagramTokenSchema,
  OutboxSchema,
];
