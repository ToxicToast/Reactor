import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ItemSchema } from './item.schema.js';

export class ItemResponseDto extends createZodDto(
  z.object({ item: ItemSchema }),
) {}
