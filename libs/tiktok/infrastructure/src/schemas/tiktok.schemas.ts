import { OutboxSchema } from '@toxictoast/shared-persistence';
import { TikTokAccountSchema } from './tiktok-account.schema.js';
import { TikTokTokenSchema } from './tiktok-token.schema.js';

export const tiktokSchemas = [
  TikTokAccountSchema,
  TikTokTokenSchema,
  OutboxSchema,
];
