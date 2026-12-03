import { publicationCheckpointSchema } from '@toxictoast/shared-persistence';

export const YouTubePublicationSchema = publicationCheckpointSchema({
  name: 'YouTubePublication',
  tableName: 'youtube_publications',
});
