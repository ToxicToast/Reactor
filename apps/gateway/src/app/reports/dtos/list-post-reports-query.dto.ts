import { createZodDto } from 'nestjs-zod';
import { PagingSchema } from '../../common/dtos/index.js';
import { ReportFilterSchema } from './report-filter.schema.js';
import { ReportMeasureSchema } from './report-measure.schema.js';

export class ListPostReportsQueryDto extends createZodDto(
  PagingSchema.extend(ReportFilterSchema.shape)
    .extend(ReportMeasureSchema.shape)
    .refine(
      (query) => (query.window === undefined) === (query.metric === undefined),
      {
        message: 'window and metric go together',
        path: ['metric'],
      },
    ),
) {}
