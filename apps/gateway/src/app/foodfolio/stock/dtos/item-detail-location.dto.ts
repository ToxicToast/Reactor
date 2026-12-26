import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class ItemDetailLocationDto extends createZodDto(
  z.object({
    location_id: z.uuid(),
  }),
) {}
