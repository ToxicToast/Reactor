import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { ScheduledJob } from '../common/interfaces/index.js';
import { JobSchedules } from '../common/schedules/index.js';
import {
  TIKTOK_QUEUE,
  TIKTOK_SCHEDULES,
  TikTokJobs,
} from './constants/index.js';

@Injectable()
export class TikTokSchedules extends JobSchedules {
  constructor(@InjectQueue(TIKTOK_QUEUE) queue: Queue) {
    super(queue);
  }

  /** täglich: ein Fehlschlag darf mit den Standard-Retries nachgeholt werden */
  protected jobs(): ReadonlyArray<ScheduledJob> {
    return [
      {
        name: TikTokJobs.ACCOUNT_SYNC,
        patternEnv: TIKTOK_SCHEDULES.ACCOUNT_SYNC.PATTERN_ENV,
        defaultPattern: TIKTOK_SCHEDULES.ACCOUNT_SYNC.DEFAULT_PATTERN,
      },
      {
        name: TikTokJobs.POSTS_SYNC,
        patternEnv: TIKTOK_SCHEDULES.POSTS_SYNC.PATTERN_ENV,
        defaultPattern: TIKTOK_SCHEDULES.POSTS_SYNC.DEFAULT_PATTERN,
      },
    ];
  }
}
