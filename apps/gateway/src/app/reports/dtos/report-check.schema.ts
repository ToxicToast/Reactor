import { z } from 'zod';

export const ReportCheckSchema = z.object({
  checked_at: z.string(),
  failures: z.number().int(),
  last_error: z.string().optional(),
});
