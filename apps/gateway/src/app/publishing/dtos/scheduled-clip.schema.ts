import { z } from 'zod';
import { ScheduledClipTargetSchema } from './scheduled-clip-target.schema.js';

export const ScheduledClipSchema = z.object({
  id: z.uuid(),
  filename: z.string(),
  mime_type: z.string(),
  size: z.number().int(),
  upload_status: z.string(),
  publish_at: z.string(),
  status: z.string(),
  targets: z.array(ScheduledClipTargetSchema),
  created_at: z.string(),
  updated_at: z.string().optional(),
  twitch_stream_id: z.string().optional(),
});
