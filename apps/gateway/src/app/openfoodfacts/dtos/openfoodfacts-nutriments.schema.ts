import { z } from 'zod';

export const OpenFoodFactsNutrimentsSchema = z.object({
  energy_kcal: z.number().optional(),
  fat: z.number().optional(),
  saturated_fat: z.number().optional(),
  carbohydrates: z.number().optional(),
  sugars: z.number().optional(),
  fiber: z.number().optional(),
  proteins: z.number().optional(),
  salt: z.number().optional(),
});
