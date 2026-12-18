import { createZodDto } from 'nestjs-zod';
import { ItemStockLimitsSchema } from './item-stock-limits.schema.js';

export class ItemStockLimitsDto extends createZodDto(ItemStockLimitsSchema) {}
