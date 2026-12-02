import { z } from 'zod';

export const InstagramAccountSchema = z.object({
  id: z.uuid(),
  instagram_id: z.string(),
  username: z.string(),
  page_id: z.string(),
  scopes: z.array(z.string()),
  connected: z.boolean(),
  created_at: z.string(),
  updated_at: z.string().optional(),
});
