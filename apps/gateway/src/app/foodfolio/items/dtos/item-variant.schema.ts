import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';

export const ItemVariantSchema = TitledSchema.extend({
  company_id: z.uuid().optional(),
  packaging_id: z.uuid().optional(),
  amount: z.number(),
  unit: z.string(),
  eans: z.array(z.string()),
});
