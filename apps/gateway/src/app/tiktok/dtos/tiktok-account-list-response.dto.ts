import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TikTokAccountSchema } from './tiktok-account.schema.js';

export class TikTokAccountListResponseDto extends createZodDto(
  z.object({ accounts: z.array(TikTokAccountSchema) }),
) {}
