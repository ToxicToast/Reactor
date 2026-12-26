import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class LocationFreezerDto extends createZodDto(
  z.object({
    freezer: z.boolean(),
  }),
) {}
