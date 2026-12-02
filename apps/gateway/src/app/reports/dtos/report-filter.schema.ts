import { SocialPlatforms } from '@toxictoast/contracts-events';
import { z } from 'zod';
import { RangeSchema } from '../../common/dtos/index.js';

/** from/to beziehen sich auf die Veröffentlichung: from einschließlich, to ausschließlich */
export const ReportFilterSchema = RangeSchema.extend({
  platform: z.enum(SocialPlatforms).optional(),
  account: z.string().trim().min(1).max(128).optional(),
});

export type ReportFilterQuery = z.infer<typeof ReportFilterSchema>;
