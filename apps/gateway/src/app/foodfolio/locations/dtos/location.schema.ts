import { z } from 'zod';
import { TitledTreeSchema } from '../../../common/dtos/index.js';

export const LocationSchema = TitledTreeSchema.extend({
  freezer: z.boolean(),
});
