import { z } from 'zod';

export const ReportAccountSnapshotSchema = z.object({
  observed_at: z.string(),
  metrics: z.object({
    followers: z.number().optional(),
    media_count: z.number().optional(),
  }),
});
