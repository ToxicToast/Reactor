import { SocialPlatforms } from '@toxictoast/contracts-events';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class ClipTargetParamDto extends createZodDto(
  z.object({
    id: z.uuid(),
    platform: z.enum(SocialPlatforms),
  }),
) {}
