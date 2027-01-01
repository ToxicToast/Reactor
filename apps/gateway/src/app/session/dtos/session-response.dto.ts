import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class SessionResponseDto extends createZodDto(
  z.object({
    type: z.string(),
    id: z.string().nullable(),
    permissions: z.array(z.string()),
  }),
) {}
