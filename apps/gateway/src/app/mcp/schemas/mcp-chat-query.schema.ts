import { z } from 'zod';
import { ChatQueryDto } from '../../twitch/service/dtos/index.js';

/** wie ChatQueryDto, aber include_deleted als echtes boolean */
export const McpChatQuerySchema = ChatQueryDto.schema.extend({
  include_deleted: z.boolean().default(false),
});
