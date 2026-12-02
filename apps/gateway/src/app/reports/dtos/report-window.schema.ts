import { z } from 'zod';
import { ReportMetricsSchema } from './report-metrics.schema.js';

export const ReportWindowSchema = z.object({
  metrics: ReportMetricsSchema,
  engagement: z.number().optional(),
  retention: z.number().optional(),
  /** nur bei total */
  observed_at: z.string().optional(),
});
