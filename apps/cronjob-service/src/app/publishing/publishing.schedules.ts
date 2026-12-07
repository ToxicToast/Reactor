import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { ScheduledJob } from '../common/interfaces/index.js';
import { JobSchedules } from '../common/schedules/index.js';
import {
  PUBLISHING_JOB_ATTEMPTS,
  PUBLISHING_QUEUE,
  PUBLISHING_SCHEDULES,
  PublishingJobs,
} from './constants/index.js';

@Injectable()
export class PublishingSchedules extends JobSchedules {
  constructor(@InjectQueue(PUBLISHING_QUEUE) queue: Queue) {
    super(queue);
  }

  protected jobs(): ReadonlyArray<ScheduledJob> {
    return [
      {
        name: PublishingJobs.CLIPS_PUBLISH,
        patternEnv: PUBLISHING_SCHEDULES.CLIPS_PUBLISH.PATTERN_ENV,
        defaultPattern: PUBLISHING_SCHEDULES.CLIPS_PUBLISH.DEFAULT_PATTERN,
        attempts: PUBLISHING_JOB_ATTEMPTS.PUBLISH,
      },
      {
        name: PublishingJobs.CLIPS_PURGE,
        patternEnv: PUBLISHING_SCHEDULES.CLIPS_PURGE.PATTERN_ENV,
        defaultPattern: PUBLISHING_SCHEDULES.CLIPS_PURGE.DEFAULT_PATTERN,
        attempts: PUBLISHING_JOB_ATTEMPTS.PURGE,
      },
      {
        name: PublishingJobs.CLIPS_LINK,
        patternEnv: PUBLISHING_SCHEDULES.CLIPS_LINK.PATTERN_ENV,
        defaultPattern: PUBLISHING_SCHEDULES.CLIPS_LINK.DEFAULT_PATTERN,
        attempts: PUBLISHING_JOB_ATTEMPTS.LINK,
      },
    ];
  }
}
