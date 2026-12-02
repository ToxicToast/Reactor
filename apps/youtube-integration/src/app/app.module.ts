import { Module } from '@nestjs/common';
import {
  SOCIAL_TOPIC_RETENTION_MS,
  SocialTopics,
  YOUTUBE_TOPIC_RETENTION_MS,
  YouTubeTopics,
} from '@toxictoast/contracts-events';
import {
  HealthModule,
  MessagingModule,
  MetricsModule,
  PersistenceModule,
  SystemModule,
} from '@toxictoast/shared-nest';
import {
  youtubeMigrations,
  youtubeSchemas,
} from '@toxictoast/youtube-infrastructure';
import { YouTubeModule } from './youtube.module.js';

@Module({
  imports: [
    SystemModule,
    PersistenceModule.forRoot({
      schemas: youtubeSchemas,
      migrations: youtubeMigrations,
    }),
    MessagingModule.forRoot({
      groupId: 'youtube-integration',
      topics: [...Object.values(SocialTopics), ...Object.values(YouTubeTopics)],
      topicRetentionMs: {
        ...SOCIAL_TOPIC_RETENTION_MS,
        ...YOUTUBE_TOPIC_RETENTION_MS,
      },
    }),
    HealthModule.forRoot({ database: true }),
    MetricsModule.forRoot({ outbox: true, consumer: false }),
    YouTubeModule,
  ],
})
export class AppModule {}
