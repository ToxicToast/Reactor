import { oauthTokenSchema } from '@toxictoast/shared-persistence';

export const TikTokTokenSchema = oauthTokenSchema({
  name: 'TikTokToken',
  tableName: 'tiktok_tokens',
  ownerColumn: 'account_id',
});
