import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ReportPostEntrySchema } from './report-post-entry.schema.js';
import { ReportPostSnapshotSchema } from './report-post-snapshot.schema.js';

export class PostReportResponseDto extends createZodDto(
  z.object({
    report: ReportPostEntrySchema,
    snapshots: z.array(ReportPostSnapshotSchema),
  }),
) {}
