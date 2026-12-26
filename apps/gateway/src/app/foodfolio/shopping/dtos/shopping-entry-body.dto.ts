import { TITLED } from '@toxictoast/shared-kernel';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Freitext oder Item: dass es genau eins ist, prüft der Service */
export class ShoppingEntryBodyDto extends createZodDto(
  z.object({
    title: z.string().trim().max(TITLED.TITLE_MAX).optional(),
    item_id: z.uuid().optional(),
    quantity: z.number().int().min(1).default(1),
  }),
) {}
