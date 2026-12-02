import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ReportAccountSnapshotSchema } from './report-account-snapshot.schema.js';
import { ReportAccountSchema } from './report-account.schema.js';

export class AccountTimelineResponseDto extends createZodDto(
  z.object({
    account: ReportAccountSchema,
    snapshots: z.array(ReportAccountSnapshotSchema),
  }),
) {}
