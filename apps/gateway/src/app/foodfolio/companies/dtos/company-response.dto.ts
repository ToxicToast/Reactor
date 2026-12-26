import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';

export class CompanyResponseDto extends createZodDto(
  z.object({ company: TitledSchema }),
) {}
