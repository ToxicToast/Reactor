import { TITLED } from '@toxictoast/shared-kernel';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Body zum Anlegen und Umbenennen von Stammdaten mit Titel */
export class TitleBodyDto extends createZodDto(
  z.object({
    title: z.string().trim().min(1).max(TITLED.TITLE_MAX),
  }),
) {}
