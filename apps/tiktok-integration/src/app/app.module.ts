import { Module } from '@nestjs/common';
import {
  SOCIAL_TOPIC_RETENTION_MS,
  SocialTopics,
  TIKTOK_TOPIC_RETENTION_MS,
  TikTokTopics,
} from '@toxictoast/contracts-events';
import {
  HealthModule,
  MessagingModule,
  MetricsModule,
  PersistenceModule,
  SystemModule,
} from '@toxictoast/shared-nest';
import {
  tiktokMigrations,
  tiktokSchemas,
} from '@toxictoast/tiktok-infrastructure';
import { TikTokModule } from './tiktok.module.js';

@Module({
  imports: [
    SystemModule,
    PersistenceModule.forRoot({
      schemas: tiktokSchemas,
      migrations: tiktokMigrations,
    }),
    MessagingModule.forRoot({
      groupId: 'tiktok-integration',
      topics: [...Object.values(SocialTopics), ...Object.values(TikTokTopics)],
      topicRetentionMs: {
        ...SOCIAL_TOPIC_RETENTION_MS,
        ...TIKTOK_TOPIC_RETENTION_MS,
      },
    }),
    HealthModule.forRoot({ database: true }),
    MetricsModule.forRoot({ outbox: true, consumer: false }),
    TikTokModule,
  ],
})
export class AppModule {}
