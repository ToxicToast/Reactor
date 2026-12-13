import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';

export class PackagingResponseDto extends createZodDto(
  z.object({ packaging: TitledSchema }),
) {}
