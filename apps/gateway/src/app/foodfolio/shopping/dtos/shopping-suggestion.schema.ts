import { z } from 'zod';

export const ShoppingSuggestionSchema = z.object({
  item_id: z.uuid(),
  title: z.string(),
  category_id: z.uuid(),
  stock: z.number().int(),
  min_sku: z.number().int(),
  max_sku: z.number().int(),
  needed: z.number().int(),
});
