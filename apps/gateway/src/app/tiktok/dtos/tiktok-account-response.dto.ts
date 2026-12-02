import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TikTokAccountSchema } from './tiktok-account.schema.js';

export class TikTokAccountResponseDto extends createZodDto(
  z.object({ account: TikTokAccountSchema }),
) {}
