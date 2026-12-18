import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitleBodySchema } from '../../../common/dtos/index.js';
import { ItemStockLimitsSchema } from './item-stock-limits.schema.js';

export class CreateItemDto extends createZodDto(
  TitleBodySchema.extend({
    category_id: z.uuid(),
    ...ItemStockLimitsSchema.shape,
  }),
) {}
