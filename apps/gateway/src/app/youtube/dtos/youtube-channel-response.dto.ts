import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { YouTubeChannelSchema } from './youtube-channel.schema.js';

export class YouTubeChannelResponseDto extends createZodDto(
  z.object({ channel: YouTubeChannelSchema }),
) {}
