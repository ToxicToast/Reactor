import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ReportAccountEntrySchema } from './report-account-entry.schema.js';

export class ReportAccountListResponseDto extends createZodDto(
  z.object({ accounts: z.array(ReportAccountEntrySchema) }),
) {}
