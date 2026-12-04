import { publicationCheckpointSchema } from '@toxictoast/shared-persistence';

export const TikTokPublicationSchema = publicationCheckpointSchema({
  name: 'TikTokPublication',
  tableName: 'tiktok_publications',
});
