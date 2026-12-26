import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ShoppingEntrySchema } from './shopping-entry.schema.js';

export class ShoppingEntryResponseDto extends createZodDto(
  z.object({ entry: ShoppingEntrySchema }),
) {}
