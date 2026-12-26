import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ItemDetailSchema } from './item-detail.schema.js';

export class ItemDetailResponseDto extends createZodDto(
  z.object({ item_detail: ItemDetailSchema }),
) {}
