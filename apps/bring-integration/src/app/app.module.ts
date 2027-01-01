import { Module } from '@nestjs/common';
import { FoodfolioChangedHandler } from '@toxictoast/bring-api';
import {
  bringMigrations,
  bringSchemas,
} from '@toxictoast/bring-infrastructure';
import { FOODFOLIO_TOPIC_RETENTION_MS } from '@toxictoast/contracts-events';
import { FALLBACK_HANDLER } from '@toxictoast/shared-messaging';
import {
  HealthModule,
  MessagingModule,
  MetricsModule,
  PersistenceModule,
  SystemModule,
} from '@toxictoast/shared-nest';
import { BringModule } from './bring.module.js';
import { BRING_FOODFOLIO } from './constants/index.js';

@Module({
  imports: [
    SystemModule,
    PersistenceModule.forRoot({
      schemas: bringSchemas,
      migrations: bringMigrations,
    }),
    MessagingModule.forRoot({
      groupId: 'bring-integration',
      imports: [BringModule],
      handlers: {
        inject: [FoodfolioChangedHandler],
        useFactory: (handler: FoodfolioChangedHandler) => {
          return {
            [FALLBACK_HANDLER]: () => handler.handle(),
          };
        },
      },
      consumeTopics: BRING_FOODFOLIO.TOPICS,
      topicRetentionMs: FOODFOLIO_TOPIC_RETENTION_MS,
      /** keine Events: nichts zu veröffentlichen */
      outbox: false,
    }),
    HealthModule.forRoot({ database: true }),
    MetricsModule.forRoot({ outbox: false, consumer: true }),
    BringModule,
  ],
})
export class AppModule {}
