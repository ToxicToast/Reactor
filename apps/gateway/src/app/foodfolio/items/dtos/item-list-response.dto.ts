import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ItemSchema } from './item.schema.js';

export class ItemListResponseDto extends createZodDto(
  z.object({ items: z.array(ItemSchema) }),
) {}
