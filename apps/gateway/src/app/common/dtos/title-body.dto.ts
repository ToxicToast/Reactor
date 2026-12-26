import { createZodDto } from 'nestjs-zod';
import { TitleBodySchema } from './title-body.schema.js';

/** Body zum Anlegen und Umbenennen von Stammdaten mit Titel */
export class TitleBodyDto extends createZodDto(TitleBodySchema) {}
