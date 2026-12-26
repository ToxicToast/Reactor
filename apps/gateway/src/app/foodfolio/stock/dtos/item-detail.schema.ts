import { z } from 'zod';

export const ItemDetailSchema = z.object({
  id: z.uuid(),
  item_id: z.uuid(),
  variant_id: z.uuid(),
  location_id: z.uuid(),
  item_title: z.string(),
  variant_title: z.string(),
  location_title: z.string(),
  warehouse_id: z.uuid().optional(),
  price: z.number().optional(),
  art_no: z.string().optional(),
  returnable: z.boolean(),
  purchased_at: z.string(),
  expires_at: z.string().optional(),
  opened_at: z.string().optional(),
  consumed_at: z.string().optional(),
  discarded_at: z.string().optional(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string().optional(),
  deleted_at: z.string().optional(),
});
