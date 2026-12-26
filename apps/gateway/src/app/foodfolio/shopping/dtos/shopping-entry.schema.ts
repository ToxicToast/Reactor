import { z } from 'zod';

export const ShoppingEntrySchema = z.object({
  id: z.uuid(),
  title: z.string().optional(),
  item_id: z.uuid().optional(),
  quantity: z.number().int(),
  done_at: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string().optional(),
  deleted_at: z.string().optional(),
});
