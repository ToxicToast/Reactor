import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ScheduledClipSchema } from './scheduled-clip.schema.js';

export class ClipListResponseDto extends createZodDto(
  z.object({ clips: z.array(ScheduledClipSchema) }),
) {}
