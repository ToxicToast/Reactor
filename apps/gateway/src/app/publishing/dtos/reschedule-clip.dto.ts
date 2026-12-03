import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class RescheduleClipDto extends createZodDto(
  z.object({ publish_at: z.iso.datetime() }),
) {}
