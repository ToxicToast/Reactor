import { z } from 'zod';
import { ListBansQueryDto } from '../../security/bans/dtos/index.js';

/** wie ListBansQueryDto, aber active_only als echtes boolean */
export const McpBanListSchema = ListBansQueryDto.schema.extend({
  active_only: z.boolean().default(true),
});
