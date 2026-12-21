import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ItemDetailSchema } from './item-detail.schema.js';

export class ItemDetailListResponseDto extends createZodDto(
  z.object({ item_details: z.array(ItemDetailSchema) }),
) {}
