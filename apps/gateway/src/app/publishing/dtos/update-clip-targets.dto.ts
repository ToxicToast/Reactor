import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ClipTargetInputSchema } from './clip-target-input.schema.js';

export class UpdateClipTargetsDto extends createZodDto(
  z.object({ targets: z.array(ClipTargetInputSchema).min(1) }),
) {}
