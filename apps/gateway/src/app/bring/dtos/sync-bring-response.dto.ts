import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class SyncBringResponseDto extends createZodDto(
  z.object({
    saved: z.number().int(),
    removed: z.number().int(),
  }),
) {}
