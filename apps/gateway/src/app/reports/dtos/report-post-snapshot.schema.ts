import { z } from 'zod';
import { ReportMetricsSchema } from './report-metrics.schema.js';

export const ReportPostSnapshotSchema = z.object({
  observed_at: z.string(),
  metrics: ReportMetricsSchema,
});
