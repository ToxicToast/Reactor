import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitleParentBodySchema } from '../../../common/dtos/index.js';

export class CreateLocationDto extends createZodDto(
  TitleParentBodySchema.extend({
    freezer: z.boolean().default(false),
  }),
) {}
