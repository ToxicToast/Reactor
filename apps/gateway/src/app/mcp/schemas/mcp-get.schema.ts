import { IdParamDto } from '../../common/dtos/index.js';
import { McpWithDeletedSchema } from './mcp-with-deleted.schema.js';

export const McpGetSchema = IdParamDto.schema.extend(
  McpWithDeletedSchema.shape,
);
