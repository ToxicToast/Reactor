import { z } from 'zod';
import { ReportWindowSchema } from './report-window.schema.js';

export const ReportWindowsSchema = z.object({
  h24: ReportWindowSchema.optional(),
  d7: ReportWindowSchema.optional(),
  d30: ReportWindowSchema.optional(),
  total: ReportWindowSchema.optional(),
});
