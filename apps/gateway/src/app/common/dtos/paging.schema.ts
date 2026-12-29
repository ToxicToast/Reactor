import { z } from 'zod';

export const PagingSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

export type PagingQuery = z.infer<typeof PagingSchema>;
