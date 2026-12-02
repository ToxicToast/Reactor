import { createZodDto } from 'nestjs-zod';
import { ReportFilterSchema } from './report-filter.schema.js';
import { ReportMeasureSchema } from './report-measure.schema.js';

export class PostPatternsQueryDto extends createZodDto(
  ReportFilterSchema.extend(ReportMeasureSchema.required().shape),
) {}
