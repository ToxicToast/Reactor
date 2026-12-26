import { z } from 'zod';

/** nur die Form; ob min höchstens max ist, prüft die Domain */
export const ItemStockLimitsSchema = z.object({
  min_sku: z.number().int().min(0),
  max_sku: z.number().int().min(0),
});
