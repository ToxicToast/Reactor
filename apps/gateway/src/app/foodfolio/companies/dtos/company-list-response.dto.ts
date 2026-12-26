import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';

export class CompanyListResponseDto extends createZodDto(
  z.object({ companies: z.array(TitledSchema) }),
) {}
