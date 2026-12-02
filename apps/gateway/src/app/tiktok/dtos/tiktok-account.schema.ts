import { z } from 'zod';

export const TikTokAccountSchema = z.object({
  id: z.uuid(),
  open_id: z.string(),
  username: z.string(),
  scopes: z.array(z.string()),
  connected: z.boolean(),
  created_at: z.string(),
  updated_at: z.string().optional(),
});
