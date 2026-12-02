import { z } from 'zod';

export const ReportPatternBucketSchema = z.object({
  key: z.string(),
  posts: z.number().int(),
  measured: z.number().int(),
  average: z.number().optional(),
  median: z.number().optional(),
});
