import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { YouTubeChannelSchema } from './youtube-channel.schema.js';

export class YouTubeChannelListResponseDto extends createZodDto(
  z.object({ channels: z.array(YouTubeChannelSchema) }),
) {}
