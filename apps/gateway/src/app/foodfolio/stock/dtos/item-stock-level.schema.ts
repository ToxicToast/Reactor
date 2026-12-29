import { z } from 'zod';

export const ItemStockLevelSchema = z.object({
  item_id: z.uuid(),
  title: z.string(),
  category_id: z.uuid(),
  stock: z.number().int(),
  min_sku: z.number().int(),
  max_sku: z.number().int(),
});
