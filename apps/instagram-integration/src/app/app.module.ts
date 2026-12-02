import { Module } from '@nestjs/common';
import {
  INSTAGRAM_TOPIC_RETENTION_MS,
  InstagramTopics,
  SOCIAL_TOPIC_RETENTION_MS,
  SocialTopics,
} from '@toxictoast/contracts-events';
import {
  instagramMigrations,
  instagramSchemas,
} from '@toxictoast/instagram-infrastructure';
import {
  HealthModule,
  MessagingModule,
  MetricsModule,
  PersistenceModule,
  SystemModule,
} from '@toxictoast/shared-nest';
import { InstagramModule } from './instagram.module.js';

@Module({
  imports: [
    SystemModule,
    PersistenceModule.forRoot({
      schemas: instagramSchemas,
      migrations: instagramMigrations,
    }),
    MessagingModule.forRoot({
      groupId: 'instagram-integration',
      topics: [
        ...Object.values(SocialTopics),
        ...Object.values(InstagramTopics),
      ],
      topicRetentionMs: {
        ...SOCIAL_TOPIC_RETENTION_MS,
        ...INSTAGRAM_TOPIC_RETENTION_MS,
      },
    }),
    HealthModule.forRoot({ database: true }),
    MetricsModule.forRoot({ outbox: true, consumer: false }),
    InstagramModule,
  ],
})
export class AppModule {}
