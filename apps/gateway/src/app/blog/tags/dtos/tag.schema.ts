import { z } from 'zod';
import { TitledSchema } from '../../../common/dtos/index.js';

export const TagSchema = TitledSchema.extend({
  slug: z.string(),
});
