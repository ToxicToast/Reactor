import type { Nullable } from '@toxictoast/shared-types';

/** YouTube liefert Zähler als String; fehlend oder unlesbar heißt null */
export const countOf = (
  value: Nullable<string> | undefined,
): Nullable<number> => {
  if (value === null || value === undefined) {
    return null;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return null;
  }
  return parsed;
};
