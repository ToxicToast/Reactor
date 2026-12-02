import type { Nullable } from '@toxictoast/shared-types';
import type { PostCheck, PostSnapshot } from '../interfaces/index.js';
import { latestSnapshotOf } from './latest-snapshot-of.function.js';

/**
 * Bis wann die Treppe gilt. Snapshots entstehen nur bei Änderung; eine
 * erfolgreiche Abfrage danach belegt, dass der Wert bis dahin gleich blieb.
 * Nach Fehlversuchen ist checked_at der Fehler, nicht der letzte Erfolg —
 * dann gilt nur der letzte Snapshot.
 */
export const measuredUntil = (
  snapshots: ReadonlyArray<PostSnapshot>,
  check: Nullable<PostCheck>,
): Nullable<Date> => {
  const latest = latestSnapshotOf(snapshots);
  if (latest === null) {
    return null;
  }
  if (
    check !== null &&
    check.failures === 0 &&
    check.checked_at.getTime() > latest.observed_at.getTime()
  ) {
    return check.checked_at;
  }
  return latest.observed_at;
};
