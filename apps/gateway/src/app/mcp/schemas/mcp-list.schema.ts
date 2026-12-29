import { PagingSchema } from '../../common/dtos/index.js';
import { McpWithDeletedSchema } from './mcp-with-deleted.schema.js';

export const McpListSchema = PagingSchema.extend(McpWithDeletedSchema.shape);
