import { IdParamDto, TitleBodySchema } from '../../common/dtos/index.js';

export const McpRenameSchema = IdParamDto.schema.extend(TitleBodySchema.shape);
