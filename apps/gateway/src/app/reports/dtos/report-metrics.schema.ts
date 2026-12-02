import { z } from 'zod';

/** fehlt ein Feld, wurde es nicht gemessen; 0 ist gemessen und null */
export const ReportMetricsSchema = z.object({
  views: z.number().optional(),
  likes: z.number().optional(),
  comments: z.number().optional(),
  shares: z.number().optional(),
  saves: z.number().optional(),
  reach: z.number().optional(),
  avg_watch_time_ms: z.number().optional(),
  total_watch_time_ms: z.number().optional(),
  avg_view_percentage: z.number().optional(),
  followers_gained: z.number().optional(),
});
