import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';

export class WarehouseResponseDto extends createZodDto(
  z.object({ warehouse: TitledSchema }),
) {}
