import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { LocationSchema } from './location.schema.js';

export class LocationListResponseDto extends createZodDto(
  z.object({ locations: z.array(LocationSchema) }),
) {}
