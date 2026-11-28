import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { ScheduledJob } from '../common/interfaces/index.js';
import { JobSchedules } from '../common/schedules/index.js';
import {
  YOUTUBE_QUEUE,
  YOUTUBE_SCHEDULES,
  YouTubeJobs,
} from './constants/index.js';

@Injectable()
export class YouTubeSchedules extends JobSchedules {
  constructor(@InjectQueue(YOUTUBE_QUEUE) queue: Queue) {
    super(queue);
  }

  /** täglich: ein Fehlschlag darf mit den Standard-Retries nachgeholt werden */
  protected jobs(): ReadonlyArray<ScheduledJob> {
    return [
      {
        name: YouTubeJobs.ACCOUNT_SYNC,
        patternEnv: YOUTUBE_SCHEDULES.ACCOUNT_SYNC.PATTERN_ENV,
        defaultPattern: YOUTUBE_SCHEDULES.ACCOUNT_SYNC.DEFAULT_PATTERN,
      },
      {
        name: YouTubeJobs.POSTS_SYNC,
        patternEnv: YOUTUBE_SCHEDULES.POSTS_SYNC.PATTERN_ENV,
        defaultPattern: YOUTUBE_SCHEDULES.POSTS_SYNC.DEFAULT_PATTERN,
      },
    ];
  }
}
