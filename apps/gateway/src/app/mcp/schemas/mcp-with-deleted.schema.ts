import { z } from 'zod';

/** wie WithDeletedQueryDto, aber als echtes boolean statt Query-Text */
export const McpWithDeletedSchema = z.object({
  with_deleted: z.boolean().default(false),
});
