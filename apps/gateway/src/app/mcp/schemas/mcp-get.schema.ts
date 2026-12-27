import { z } from 'zod';
import { IdParamDto } from '../../common/dtos/index.js';

export const McpGetSchema = IdParamDto.schema.extend({
  with_deleted: z.boolean().default(false),
});
