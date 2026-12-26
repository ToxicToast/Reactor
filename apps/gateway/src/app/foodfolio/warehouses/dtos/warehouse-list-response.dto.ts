import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';

export class WarehouseListResponseDto extends createZodDto(
  z.object({ warehouses: z.array(TitledSchema) }),
) {}
