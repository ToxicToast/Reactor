import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class EanParamDto extends createZodDto(
  z.object({
    ean: z.string().trim().min(1),
  }),
) {}
