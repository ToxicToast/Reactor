import { OutboxSchema } from '@toxictoast/shared-persistence';
import { YouTubeChannelSchema } from './youtube-channel.schema.js';
import { YouTubePublicationSchema } from './youtube-publication.schema.js';
import { YouTubeTokenSchema } from './youtube-token.schema.js';

export const youtubeSchemas = [
  YouTubeChannelSchema,
  YouTubeTokenSchema,
  YouTubePublicationSchema,
  OutboxSchema,
];
