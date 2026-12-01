import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { InstagramAccountSchema } from './instagram-account.schema.js';

export class InstagramAccountResponseDto extends createZodDto(
  z.object({ account: InstagramAccountSchema }),
) {}
