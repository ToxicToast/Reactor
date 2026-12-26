import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ShoppingEntrySchema } from './shopping-entry.schema.js';
import { ShoppingSuggestionSchema } from './shopping-suggestion.schema.js';

export class ShoppingListResponseDto extends createZodDto(
  z.object({
    suggestions: z.array(ShoppingSuggestionSchema),
    entries: z.array(ShoppingEntrySchema),
  }),
) {}
