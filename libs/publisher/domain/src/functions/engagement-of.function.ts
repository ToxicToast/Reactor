import type { Nullable } from '@toxictoast/shared-types';
import type { PostMetrics } from '../types/index.js';

/** null statt NaN oder Infinity, sonst wäre es im JSON von „nicht messbar“ nicht zu unterscheiden */
export const engagementOf = (metrics: PostMetrics): Nullable<number> => {
  if (metrics.views === null || metrics.views === 0) {
    return null;
  }
  if (metrics.likes === null && metrics.comments === null) {
    return null;
  }
  return ((metrics.likes ?? 0) + (metrics.comments ?? 0)) / metrics.views;
};
