import { z } from 'zod';

export const ReportAccountSchema = z.object({
  platform: z.string(),
  remote_id: z.string(),
  handle: z.string(),
  display_name: z.string().optional(),
  url: z.string().optional(),
});
