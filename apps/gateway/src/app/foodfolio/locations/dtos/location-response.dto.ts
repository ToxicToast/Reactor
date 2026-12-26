import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { LocationSchema } from './location.schema.js';

export class LocationResponseDto extends createZodDto(
  z.object({ location: LocationSchema }),
) {}
