import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitledTreeSchema } from '../../../common/dtos/index.js';

export class FoodfolioCategoryResponseDto extends createZodDto(
  z.object({ category: TitledTreeSchema }),
) {}
