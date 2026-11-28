import { z } from 'zod';

export const YouTubeChannelSchema = z.object({
  id: z.uuid(),
  youtube_id: z.string(),
  handle: z.string().optional(),
  title: z.string(),
  scopes: z.array(z.string()),
  connected: z.boolean(),
  created_at: z.string(),
  updated_at: z.string().optional(),
});
