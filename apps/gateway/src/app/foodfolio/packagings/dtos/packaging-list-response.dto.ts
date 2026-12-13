import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';

export class PackagingListResponseDto extends createZodDto(
  z.object({ packagings: z.array(TitledSchema) }),
) {}
