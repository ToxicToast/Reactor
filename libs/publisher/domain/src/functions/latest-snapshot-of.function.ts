import type { Nullable } from '@toxictoast/shared-types';
import type { PostSnapshot } from '../interfaces/index.js';

/** sortiert selbst; eine reine Funktion hängt nicht an der Reihenfolge einer Abfrage */
export const latestSnapshotOf = (
  snapshots: ReadonlyArray<PostSnapshot>,
): Nullable<PostSnapshot> => {
  let latest: Nullable<PostSnapshot> = null;
  for (const snapshot of snapshots) {
    if (
      latest === null ||
      snapshot.observed_at.getTime() > latest.observed_at.getTime()
    ) {
      latest = snapshot;
    }
  }
  return latest;
};
