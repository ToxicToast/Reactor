import { z } from 'zod';
import { OpenFoodFactsNutrimentsSchema } from './openfoodfacts-nutriments.schema.js';

export const OpenFoodFactsProductSchema = z.object({
  id: z.uuid(),
  ean: z.string(),
  name: z.string().optional(),
  brand: z.string().optional(),
  quantity: z.string().optional(),
  amount: z.number().optional(),
  unit: z.string().optional(),
  serving_size: z.string().optional(),
  image_url: z.string().optional(),
  nutriscore_grade: z.string().optional(),
  nova_group: z.number().int().optional(),
  nutriments_100g: OpenFoodFactsNutrimentsSchema.optional(),
  nutriments_serving: OpenFoodFactsNutrimentsSchema.optional(),
  categories: z.array(z.string()),
  allergens: z.array(z.string()),
  raw: z.unknown(),
  fetched_at: z.string(),
  created_at: z.string(),
  updated_at: z.string().optional(),
});
