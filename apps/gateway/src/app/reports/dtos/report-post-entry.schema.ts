import { z } from 'zod';
import { ReportCheckSchema } from './report-check.schema.js';
import { ReportPostSchema } from './report-post.schema.js';
import { ReportWindowsSchema } from './report-windows.schema.js';

export const ReportPostEntrySchema = z.object({
  post: ReportPostSchema,
  windows: ReportWindowsSchema,
  /** fehlt: nie abgefragt */
  check: ReportCheckSchema.optional(),
});
