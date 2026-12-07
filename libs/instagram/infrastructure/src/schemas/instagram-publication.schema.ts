import { publicationCheckpointSchema } from '@toxictoast/shared-persistence';

export const InstagramPublicationSchema = publicationCheckpointSchema({
  name: 'InstagramPublication',
  tableName: 'instagram_publications',
});
