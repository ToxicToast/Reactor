import { oauthTokenSchema } from '@toxictoast/shared-persistence';

export const YouTubeTokenSchema = oauthTokenSchema({
  name: 'YouTubeToken',
  tableName: 'youtube_tokens',
  ownerColumn: 'channel_id',
});
