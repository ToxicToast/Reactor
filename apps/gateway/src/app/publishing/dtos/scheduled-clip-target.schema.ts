import { z } from 'zod';

export const ScheduledClipTargetSchema = z.object({
  platform: z.string(),
  status: z.string(),
  title: z.string().optional(),
  caption: z.string().optional(),
  privacy: z.string().optional(),
  remote_id: z.string().optional(),
  attempts: z.number().int(),
  next_attempt_at: z.string().optional(),
  lease_expires_at: z.string().optional(),
  last_error: z.string().optional(),
  published_at: z.string().optional(),
  post_remote_id: z.string().optional(),
});
