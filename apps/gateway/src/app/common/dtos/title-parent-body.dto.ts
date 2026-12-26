import { createZodDto } from 'nestjs-zod';
import { TitleParentBodySchema } from './title-parent-body.schema.js';

/** Body zum Anlegen in einem Baum mit Titel */
export class TitleParentBodyDto extends createZodDto(TitleParentBodySchema) {}
