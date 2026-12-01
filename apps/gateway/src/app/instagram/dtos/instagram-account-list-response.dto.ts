import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { InstagramAccountSchema } from './instagram-account.schema.js';

export class InstagramAccountListResponseDto extends createZodDto(
  z.object({ accounts: z.array(InstagramAccountSchema) }),
) {}
