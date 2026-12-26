import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitledTreeSchema } from '../../../common/dtos/index.js';

export class FoodfolioCategoryListResponseDto extends createZodDto(
  z.object({ categories: z.array(TitledTreeSchema) }),
) {}
