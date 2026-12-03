import { createZodDto } from 'nestjs-zod';
import { PagingSchema } from '../../common/dtos/index.js';

export class ListClipsQueryDto extends createZodDto(PagingSchema) {}
