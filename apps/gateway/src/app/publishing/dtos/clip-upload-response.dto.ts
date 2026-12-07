import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ScheduledClipSchema } from './scheduled-clip.schema.js';

export class ClipUploadResponseDto extends createZodDto(
  z.object({
    clip: ScheduledClipSchema,
    upload_url: z.url(),
    /** Sekunden */
    expires_in: z.number().int(),
  }),
) {}
