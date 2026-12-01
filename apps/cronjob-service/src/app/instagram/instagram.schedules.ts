import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { ScheduledJob } from '../common/interfaces/index.js';
import { JobSchedules } from '../common/schedules/index.js';
import {
  INSTAGRAM_QUEUE,
  INSTAGRAM_SCHEDULES,
  InstagramJobs,
} from './constants/index.js';

@Injectable()
export class InstagramSchedules extends JobSchedules {
  constructor(@InjectQueue(INSTAGRAM_QUEUE) queue: Queue) {
    super(queue);
  }

  /** täglich: ein Fehlschlag darf mit den Standard-Retries nachgeholt werden */
  protected jobs(): ReadonlyArray<ScheduledJob> {
    return [
      {
        name: InstagramJobs.ACCOUNT_SYNC,
        patternEnv: INSTAGRAM_SCHEDULES.ACCOUNT_SYNC.PATTERN_ENV,
        defaultPattern: INSTAGRAM_SCHEDULES.ACCOUNT_SYNC.DEFAULT_PATTERN,
      },
      {
        name: InstagramJobs.POSTS_SYNC,
        patternEnv: INSTAGRAM_SCHEDULES.POSTS_SYNC.PATTERN_ENV,
        defaultPattern: INSTAGRAM_SCHEDULES.POSTS_SYNC.DEFAULT_PATTERN,
      },
    ];
  }
}
