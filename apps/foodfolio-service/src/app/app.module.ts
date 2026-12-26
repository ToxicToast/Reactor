import { Module } from '@nestjs/common';
import {
  FOODFOLIO_TOPIC_RETENTION_MS,
  FoodfolioItemDetailEvents,
  FoodfolioTopics,
} from '@toxictoast/contracts-events';
import { ItemPurchasedHandler } from '@toxictoast/foodfolio-api';
import {
  foodfolioMigrations,
  foodfolioSchemas,
} from '@toxictoast/foodfolio-infrastructure';
import { eventKey } from '@toxictoast/shared-kernel';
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
      imports: [FoodfolioModule],
      handlers: {
        inject: [ItemPurchasedHandler],
        useFactory: (purchased: ItemPurchasedHandler) => {
          return {
            [eventKey(
              FoodfolioTopics.ITEM_DETAIL,
              FoodfolioItemDetailEvents.PURCHASED,
            )]: (event) => purchased.handle(event.payload),
          };
        },
      },
      topics: [...Object.values(FoodfolioTopics)],
      topicRetentionMs: FOODFOLIO_TOPIC_RETENTION_MS,
    }),
    HealthModule.forRoot({ database: true }),
    MetricsModule.forRoot({ outbox: true, consumer: true }),
    FoodfolioModule,
  ],
})
export class AppModule {}
