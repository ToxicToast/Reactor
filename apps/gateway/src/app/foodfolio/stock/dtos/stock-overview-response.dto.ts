import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ItemStockLevelSchema } from './item-stock-level.schema.js';

export class StockOverviewResponseDto extends createZodDto(
  z.object({ items: z.array(ItemStockLevelSchema) }),
) {}
