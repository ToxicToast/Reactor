import { z } from 'zod';

/** gültige Werte prüft der publisher-service; hier nur die Form */
export const ReportMeasureSchema = z.object({
  window: z.string().trim().min(1).max(16).optional(),
  metric: z.string().trim().min(1).max(40).optional(),
});

export type ReportMeasureQuery = z.infer<typeof ReportMeasureSchema>;
