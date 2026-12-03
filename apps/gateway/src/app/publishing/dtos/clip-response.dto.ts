import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ScheduledClipSchema } from './scheduled-clip.schema.js';

export class ClipResponseDto extends createZodDto(
  z.object({ clip: ScheduledClipSchema }),
) {}
