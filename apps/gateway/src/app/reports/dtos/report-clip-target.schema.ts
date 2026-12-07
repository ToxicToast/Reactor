import { z } from 'zod';
import { ReportPostEntrySchema } from './report-post-entry.schema.js';

export const ReportClipTargetSchema = z.object({
  platform: z.string(),
  status: z.string(),
  /** fehlt: noch kein Post bekannt (TikTok vor dem Posten) */
  post_remote_id: z.string().optional(),
  /** fehlt: Post noch nicht gesynct */
  report: ReportPostEntrySchema.optional(),
});
