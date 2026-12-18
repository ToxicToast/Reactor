import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class ItemCategoryDto extends createZodDto(
  z.object({
    category_id: z.uuid(),
  }),
) {}
