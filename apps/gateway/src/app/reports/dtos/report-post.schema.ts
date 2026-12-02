import { z } from 'zod';

export const ReportPostSchema = z.object({
  platform: z.string(),
  remote_id: z.string(),
  account_remote_id: z.string(),
  url: z.string(),
  title: z.string().optional(),
  caption: z.string().optional(),
  published_at: z.string(),
  duration_seconds: z.number().optional(),
  origin: z.string(),
});
