import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TwitchStreamIdSchema } from './twitch-stream-id.schema.js';

/** null entfernt die Zuordnung */
export class AssignClipStreamDto extends createZodDto(
  z.object({ twitch_stream_id: TwitchStreamIdSchema.nullable() }),
) {}
