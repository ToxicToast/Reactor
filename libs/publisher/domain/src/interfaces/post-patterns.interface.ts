import type { PatternBucket } from './pattern-bucket.interface.js';

export interface PostPatterns {
  /** immer 7 Einträge, Montag zuerst */
  readonly weekday: Array<PatternBucket>;
  /** immer 24 Einträge, 0 Uhr zuerst */
  readonly hour: Array<PatternBucket>;
  /** alle Stufen, kürzeste zuerst */
  readonly text_length: Array<PatternBucket>;
  /** nur ab REPORT_PATTERNS.MIN_HASHTAG_POSTS, häufigste zuerst */
  readonly hashtag: Array<PatternBucket>;
}
