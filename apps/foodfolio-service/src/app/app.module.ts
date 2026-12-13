import { Module } from '@nestjs/common';
import {
  FOODFOLIO_TOPIC_RETENTION_MS,
  FoodfolioTopics,
} from '@toxictoast/contracts-events';
import {
  foodfolioMigrations,
  foodfolioSchemas,
} from '@toxictoast/foodfolio-infrastructure';
import {
  HealthModule,
  MessagingModule,
  MetricsModule,
  PersistenceModule,
  SystemModule,
} from '@toxictoast/shared-nest';
import { FoodfolioModule } from './foodfolio.module.js';

@Module({
  imports: [
    SystemModule,
    PersistenceModule.forRoot({
      schemas: foodfolioSchemas,
      migrations: foodfolioMigrations,
    }),
    MessagingModule.forRoot({
      groupId: 'foodfolio-service',
      topics: [...Object.values(FoodfolioTopics)],
      topicRetentionMs: FOODFOLIO_TOPIC_RETENTION_MS,
    }),
    HealthModule.forRoot({ database: true }),
    MetricsModule.forRoot({ outbox: true, consumer: false }),
    FoodfolioModule,
  ],
})
export class AppModule {}
