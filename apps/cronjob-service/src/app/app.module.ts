import { ExpressAdapter } from '@bull-board/express';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import {
  HealthModule,
  MetricsModule,
  SystemModule,
} from '@toxictoast/shared-nest';
import { redisConnectionFromEnv } from '@toxictoast/shared-system';
import { AuditJobsModule } from './audit/audit-jobs.module.js';
import { BlogJobsModule } from './blog/blog-jobs.module.js';
import { CronjobConfigModule } from './cronjob-config.module.js';
import { FoodfolioJobsModule } from './foodfolio/foodfolio-jobs.module.js';
import { defaultJobOptionsFromEnv } from './functions/index.js';
import { InstagramJobsModule } from './instagram/instagram-jobs.module.js';
import { PublishingJobsModule } from './publishing/publishing-jobs.module.js';
import { SocialJobsModule } from './social/social-jobs.module.js';
import { TikTokJobsModule } from './tiktok/tiktok-jobs.module.js';
import { TwitchBotJobsModule } from './twitch-bot/twitch-bot-jobs.module.js';
import { TwitchJobsModule } from './twitch/twitch-jobs.module.js';
import { YouTubeJobsModule } from './youtube/youtube-jobs.module.js';

@Module({
  imports: [
    SystemModule,
    CronjobConfigModule,
    HealthModule.forRoot({ database: false }),
    MetricsModule.forRoot({ outbox: false }),
    BullModule.forRootAsync({
      useFactory: () => {
        return {
          connection: redisConnectionFromEnv(),
          defaultJobOptions: defaultJobOptionsFromEnv(),
          prefix: 'cronjob',
        };
      },
    }),
    BullBoardModule.forRoot({
      route: '/admin/queues',
      adapter: ExpressAdapter,
    }),
    BlogJobsModule,
    AuditJobsModule,
    TwitchBotJobsModule,
    TwitchJobsModule,
    YouTubeJobsModule,
    InstagramJobsModule,
    TikTokJobsModule,
    SocialJobsModule,
    PublishingJobsModule,
    FoodfolioJobsModule,
  ],
})
export class AppModule {}
