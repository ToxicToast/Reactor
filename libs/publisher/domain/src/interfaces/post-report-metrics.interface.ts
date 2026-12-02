import type { Nullable } from '@toxictoast/shared-types';
import type { PostMetrics } from '../types/index.js';

/** Kennzahlen eines Fensters samt dem, was aus ihnen gerechnet wird */
export interface PostReportMetrics {
  readonly metrics: PostMetrics;
  /** (Likes + Kommentare) / Aufrufe; null ohne Aufrufe */
  readonly engagement: Nullable<number>;
  /** Anteil des Beitrags, der im Schnitt gesehen wurde; über 1 möglich, Wiederholungen zählen mit */
  readonly retention: Nullable<number>;
}
