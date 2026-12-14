import { TITLED } from '@toxictoast/shared-kernel';
import { z } from 'zod';

export const TitleBodySchema = z.object({
  title: z.string().trim().min(1).max(TITLED.TITLE_MAX),
});
