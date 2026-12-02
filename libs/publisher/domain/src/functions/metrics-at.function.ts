import type { Nullable } from '@toxictoast/shared-types';
import type { PostSnapshot } from '../interfaces/index.js';
import type { PostMetrics } from '../types/index.js';

/** Treppe: der letzte Stand vor oder genau zu at. Vor der ersten Messung und hinter until wird nichts erfunden */
export const metricsAt = (
  snapshots: ReadonlyArray<PostSnapshot>,
  at: Date,
  until: Date,
): Nullable<PostMetrics> => {
  if (at.getTime() > until.getTime()) {
    return null;
  }
  let found: Nullable<PostSnapshot> = null;
  for (const snapshot of snapshots) {
    const observed = snapshot.observed_at.getTime();
    if (observed > at.getTime()) {
      continue;
    }
    if (found === null || observed > found.observed_at.getTime()) {
      found = snapshot;
    }
  }
  return found?.metrics ?? null;
};
