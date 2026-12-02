import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ReportPatternBucketSchema } from './report-pattern-bucket.schema.js';

export class PostPatternsResponseDto extends createZodDto(
  z.object({
    weekday: z.array(ReportPatternBucketSchema),
    hour: z.array(ReportPatternBucketSchema),
    text_length: z.array(ReportPatternBucketSchema),
    hashtag: z.array(ReportPatternBucketSchema),
  }),
) {}
