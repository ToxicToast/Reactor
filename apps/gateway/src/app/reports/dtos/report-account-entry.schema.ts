import { z } from 'zod';
import { ReportAccountSnapshotSchema } from './report-account-snapshot.schema.js';
import { ReportAccountSchema } from './report-account.schema.js';

export const ReportAccountEntrySchema = z.object({
  account: ReportAccountSchema,
  latest: ReportAccountSnapshotSchema.optional(),
});
