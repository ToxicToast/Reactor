import type { Nullable } from '@toxictoast/shared-types';
import type { PatternBucket } from '../interfaces/index.js';

export const patternBucketOf = (
  key: string,
  values: ReadonlyArray<Nullable<number>>,
): PatternBucket => {
  const measured = values
    .filter((value): value is number => value !== null)
    .sort((a, b) => a - b);
  if (measured.length === 0) {
    return {
      key,
      posts: values.length,
      measured: 0,
      average: null,
      median: null,
    };
  }
  const sum = measured.reduce((total, value) => total + value, 0);
  const middle = Math.floor(measured.length / 2);
  const median =
    measured.length % 2 === 0
      ? (measured[middle - 1] + measured[middle]) / 2
      : measured[middle];
  return {
    key,
    posts: values.length,
    measured: measured.length,
    average: sum / measured.length,
    median,
  };
};
