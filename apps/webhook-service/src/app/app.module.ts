import { Module } from '@nestjs/common';
import {
  EVENT_TOPICS,
  WEBHOOK_TOPIC_RETENTION_MS,
  WebhookTopics,
} from '@toxictoast/contracts-events';
import {
  HealthModule,
  MessagingModule,
  MetricsModule,
  PersistenceModule,
  SystemModule,
  WebhooksModule,
} from '@toxictoast/shared-nest';
import { DiscordWebhookFormatter } from '@toxictoast/shared-webhooks-infrastructure';
import { WebhookEventHandler } from '@toxictoast/webhook-api';
import {
  WEBHOOK_DISCORD_EMBEDS,
  webhookMigrations,
  webhookServiceSchemas,
} from '@toxictoast/webhook-infrastructure';
import { WEBHOOK_SERVICE_ENV } from './constants/index.js';
import { WebhookModule } from './webhook.module.js';

@Module({
  imports: [
    SystemModule,
    PersistenceModule.forRoot({
      schemas: webhookServiceSchemas,
      migrations: webhookMigrations,
    }),
    WebhooksModule.forRoot({
      secretKeyEnvPrefix: WEBHOOK_SERVICE_ENV.WEBHOOK_SECRET_KEYRING_PREFIX,
      formatters: [new DiscordWebhookFormatter(WEBHOOK_DISCORD_EMBEDS)],
    }),
    MessagingModule.forRoot({
      groupId: 'webhook-service',
      imports: [WebhookModule],
      handlers: {
        inject: [WebhookEventHandler],
        useFactory: (handler: WebhookEventHandler) => {
          return {
            '*': (event) => handler.handle(event),
          };
        },
      },
      topics: Object.values(WebhookTopics),
      consumeTopics: EVENT_TOPICS,
      topicRetentionMs: WEBHOOK_TOPIC_RETENTION_MS,
    }),
    HealthModule.forRoot({ database: true }),
    MetricsModule.forRoot({ outbox: true, consumer: true }),
    WebhookModule,
  ],
})
export class AppModule {}
