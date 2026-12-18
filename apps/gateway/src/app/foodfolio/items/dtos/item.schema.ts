import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';
import { ItemVariantSchema } from './item-variant.schema.js';

export const ItemSchema = TitledSchema.extend({
  category_id: z.uuid(),
  min_sku: z.number().int(),
  max_sku: z.number().int(),
  variants: z.array(ItemVariantSchema),
});
