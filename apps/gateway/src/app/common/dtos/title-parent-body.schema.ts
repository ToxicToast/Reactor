import { z } from 'zod';
import { TitleBodySchema } from './title-body.schema.js';

export const TitleParentBodySchema = TitleBodySchema.extend({
  parent_id: z.uuid().optional(),
});
