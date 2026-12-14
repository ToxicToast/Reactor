import { z } from 'zod';
import { TitledSchema } from './titled.schema.js';

export const TitledTreeSchema = TitledSchema.extend({
  parent_id: z.uuid().optional(),
});
