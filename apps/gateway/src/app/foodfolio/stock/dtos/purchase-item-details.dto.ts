import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Menge, Preis und Artikelnummer prüft der Service; hier nur die Form */
export class PurchaseItemDetailsDto extends createZodDto(
  z.object({
    item_id: z.uuid(),
    variant_id: z.uuid(),
    location_id: z.uuid(),
    warehouse_id: z.uuid().optional(),
    price: z.number().min(0).optional(),
    art_no: z.string().trim().optional(),
    returnable: z.boolean().default(false),
    purchased_at: z.iso.datetime().optional(),
    expires_at: z.iso.datetime().optional(),
    quantity: z.number().int().min(1).default(1),
  }),
) {}
