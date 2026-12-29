import { IdParamDto, ParentBodyDto } from '../../common/dtos/index.js';

export const McpChangeParentSchema = IdParamDto.schema.extend(
  ParentBodyDto.schema.shape,
);
