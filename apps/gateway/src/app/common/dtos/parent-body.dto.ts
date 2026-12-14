import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Body zum Umhängen in einem Baum; null hängt an die Wurzel */
export class ParentBodyDto extends createZodDto(
  z.object({
    parent_id: z.uuid().nullable(),
  }),
) {}
