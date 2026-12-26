import { z } from 'zod';

/** Antwort für Stammdaten, die nur einen Titel haben */
export const TitledSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  created_at: z.string(),
  updated_at: z.string().optional(),
  deleted_at: z.string().optional(),
});
