import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { ScheduledJob } from '../common/interfaces/index.js';
import { JobSchedules } from '../common/schedules/index.js';
import {
  FOODFOLIO_QUEUE,
  FOODFOLIO_SCHEDULES,
  FoodfolioJobs,
} from './constants/index.js';

@Injectable()
export class FoodfolioSchedules extends JobSchedules {
  constructor(@InjectQueue(FOODFOLIO_QUEUE) queue: Queue) {
    super(queue);
  }

  protected jobs(): ReadonlyArray<ScheduledJob> {
    return [
      {
        name: FoodfolioJobs.EXPIRY_WARNING,
        patternEnv: FOODFOLIO_SCHEDULES.EXPIRY_WARNING.PATTERN_ENV,
        defaultPattern: FOODFOLIO_SCHEDULES.EXPIRY_WARNING.DEFAULT_PATTERN,
      },
    ];
  }
}
