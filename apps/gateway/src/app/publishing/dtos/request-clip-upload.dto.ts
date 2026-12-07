import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ClipTargetInputSchema } from './clip-target-input.schema.js';
import { TwitchStreamIdSchema } from './twitch-stream-id.schema.js';

export class RequestClipUploadDto extends createZodDto(
  z.object({
    filename: z.string().trim().min(1).max(255),
    mime_type: z.string().trim().min(1).max(100),
    size: z.number().int().positive(),
    publish_at: z.iso.datetime(),
    targets: z.array(ClipTargetInputSchema).min(1),
    twitch_stream_id: TwitchStreamIdSchema.optional(),
  }),
) {}
