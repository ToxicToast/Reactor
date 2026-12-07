import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ReportClipTargetSchema } from './report-clip-target.schema.js';

export class ClipReportResponseDto extends createZodDto(
  z.object({
    id: z.uuid(),
    filename: z.string(),
    publish_at: z.string(),
    status: z.string(),
    targets: z.array(ReportClipTargetSchema),
  }),
) {}
