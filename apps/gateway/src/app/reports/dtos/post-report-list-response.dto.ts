import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ReportPostEntrySchema } from './report-post-entry.schema.js';

export class PostReportListResponseDto extends createZodDto(
  z.object({
    /** Treffer vor dem Blättern */
    total: z.number().int(),
    items: z.array(ReportPostEntrySchema),
  }),
) {}
