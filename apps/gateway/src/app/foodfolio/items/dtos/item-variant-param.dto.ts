import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class ItemVariantParamDto extends createZodDto(
  z.object({
    id: z.uuid(),
    variant_id: z.uuid(),
  }),
) {}
