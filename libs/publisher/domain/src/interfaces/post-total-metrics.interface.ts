import type { PostReportMetrics } from './post-report-metrics.interface.js';

/** der neueste Stand; existiert auch, wenn die altersnormierten Fenster leer bleiben */
export interface PostTotalMetrics extends PostReportMetrics {
  readonly observed_at: Date;
}
