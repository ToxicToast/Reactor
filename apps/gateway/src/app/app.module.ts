import { randomUUID } from 'node:crypto';
import {
  Module,
  type MiddlewareConsumer,
  type NestModule,
} from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import {
  SECURITY_TOPIC_RETENTION_MS,
  SecurityTopics,
  SHORTENER_TOPIC_RETENTION_MS,
  ShortenerTopics,
} from '@toxictoast/contracts-events';
import {
  HealthModule,
  MessagingModule,
  MetricsModule,
  SystemModule,
} from '@toxictoast/shared-nest';
import { ZodValidationPipe } from 'nestjs-zod';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { HttpActorInterceptor } from './auth/interceptors/index.js';
import { BlogModule } from './blog/blog.module.js';
import { CorrelationMiddleware } from './correlation/middlewares/index.js';
import { GrpcExceptionFilter } from './grpc/filters/index.js';
import { InstagramAdminModule } from './instagram/instagram-admin.module.js';
import { AccessReportModule } from './security/access-report.module.js';
import { BanListModule } from './security/ban-list.module.js';
import { IpBanHandler } from './security/consumers/index.js';
import { BanMiddleware } from './security/middlewares/index.js';
import { BanAdminModule } from './security/bans/ban-admin.module.js';
import { AuditAdminModule } from './audit/audit-admin.module.js';
import { TwitchAdminModule } from './twitch/twitch-admin.module.js';
import { TwitchServiceModule } from './twitch/service/twitch-service.module.js';
import { ShortenerModule } from './shortener/shortener.module.js';
import { YouTubeAdminModule } from './youtube/youtube-admin.module.js';
import { TikTokAdminModule } from './tiktok/tiktok-admin.module.js';
import { ReportsAdminModule } from './reports/reports-admin.module.js';
import { PublishingAdminModule } from './publishing/publishing-admin.module.js';
import { WebhooksAdminModule } from './webhooks/webhooks-admin.module.js';
import { FoodfolioModule } from './foodfolio/foodfolio.module.js';
import { OpenFoodFactsModule } from './openfoodfacts/openfoodfacts.module.js';
import { BringModule } from './bring/bring.module.js';
import { SessionModule } from './session/session.module.js';
import { McpModule } from './mcp/mcp.module.js';

@Module({
  imports: [
    SystemModule,
    HealthModule.forRoot({ database: false, replay: true }),
    MetricsModule.forRoot({ outbox: false, consumer: true }),
    MessagingModule.forRoot({
      groupId: `gateway-${randomUUID()}`,
      outbox: false,
      replay: true,
      imports: [BanListModule],
      handlers: {
        inject: [IpBanHandler],
        useFactory: (handler: IpBanHandler) => {
          return {
            'security.ip.banned': (event) => handler.banned(event.payload),
            'security.ip.unbanned': (event) => handler.unbanned(event.payload),
          };
        },
      },
      topics: [SecurityTopics.ACCESS, ShortenerTopics.CLICK],
      topicRetentionMs: {
        ...SECURITY_TOPIC_RETENTION_MS,
        ...SHORTENER_TOPIC_RETENTION_MS,
      },
    }),
    BanListModule,
    AccessReportModule,
    AuthModule,
    AdminModule,
    BlogModule,
    BanAdminModule,
    AuditAdminModule,
    TwitchAdminModule,
    TwitchServiceModule,
    ShortenerModule,
    YouTubeAdminModule,
    InstagramAdminModule,
    TikTokAdminModule,
    ReportsAdminModule,
    PublishingAdminModule,
    WebhooksAdminModule,
    FoodfolioModule,
    OpenFoodFactsModule,
    BringModule,
    SessionModule,
    McpModule,
  ],
  providers: [
    // ── Auth ────────────────────────────────────
    { provide: APP_INTERCEPTOR, useClass: HttpActorInterceptor },

    // ── HTTP ────────────────────────────────────
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    { provide: APP_FILTER, useClass: GrpcExceptionFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationMiddleware, BanMiddleware).forRoutes('{*path}');
  }
}
