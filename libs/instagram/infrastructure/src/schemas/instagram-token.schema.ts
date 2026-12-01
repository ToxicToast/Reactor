import { oauthTokenSchema } from '@toxictoast/shared-persistence';

export const InstagramTokenSchema = oauthTokenSchema({
  name: 'InstagramToken',
  tableName: 'instagram_tokens',
  ownerColumn: 'account_id',
});
