import { SocialPlatforms } from '@toxictoast/contracts-events';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export class ReportRefParamDto extends createZodDto(
  z.object({
    platform: z.enum(SocialPlatforms),
    remote_id: z.string().trim().min(1).max(128),
  }),
) {}
