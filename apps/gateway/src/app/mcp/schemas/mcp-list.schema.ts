import { z } from 'zod';
import { PagingSchema } from '../../common/dtos/index.js';

/** wie ListQueryDto, aber with_deleted als echtes boolean statt Query-Text */
export const McpListSchema = PagingSchema.extend({
  with_deleted: z.boolean().default(false),
});
