import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { ScheduledJob } from '../common/interfaces/index.js';
import { JobSchedules } from '../common/schedules/index.js';
import {
  SOCIAL_JOB_ATTEMPTS,
  SOCIAL_QUEUE,
  SOCIAL_SCHEDULES,
  SocialJobs,
} from './constants/index.js';

@Injectable()
export class SocialSchedules extends JobSchedules {
  constructor(@InjectQueue(SOCIAL_QUEUE) queue: Queue) {
    super(queue);
  }

  protected jobs(): ReadonlyArray<ScheduledJob> {
    return [
      {
        name: SocialJobs.POST_METRICS_SYNC,
        patternEnv: SOCIAL_SCHEDULES.POST_METRICS_SYNC.PATTERN_ENV,
        defaultPattern: SOCIAL_SCHEDULES.POST_METRICS_SYNC.DEFAULT_PATTERN,
        attempts: SOCIAL_JOB_ATTEMPTS.SYNC,
      },
    ];
  }
}
