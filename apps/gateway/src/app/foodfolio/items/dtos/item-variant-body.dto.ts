import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitleBodySchema } from '../../../common/dtos/index.js';

/** unit und EANs prüft der Service; hier nur die Form */
export class ItemVariantBodyDto extends createZodDto(
  TitleBodySchema.extend({
    company_id: z.uuid().optional(),
    packaging_id: z.uuid().optional(),
    amount: z.number().positive(),
    unit: z.string().trim().min(1),
    eans: z.array(z.string().trim().min(1)).default([]),
  }),
) {}
