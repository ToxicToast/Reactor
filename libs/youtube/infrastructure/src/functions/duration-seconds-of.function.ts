import { TIME_S, type Nullable } from '@toxictoast/shared-types';
import { ISO_DURATION_PATTERN } from '../constants/index.js';

export const durationSecondsOf = (
  value: Nullable<string> | undefined,
): Nullable<number> => {
  if (!value) {
    return null;
  }
  const match = ISO_DURATION_PATTERN.exec(value);
  if (!match) {
    return null;
  }
  const [, days, hours, minutes, seconds] = match;
  return (
    Number(days ?? 0) * TIME_S.DAY +
    Number(hours ?? 0) * TIME_S.HOUR +
    Number(minutes ?? 0) * TIME_S.MINUTE +
    Number(seconds ?? 0)
  );
};
