import type { Nullable } from '@toxictoast/shared-types';
import { REPORT_PATTERNS, REPORT_TIME } from '../constants/index.js';
import type {
  PatternBucket,
  PatternEntry,
  PostPatterns,
} from '../interfaces/index.js';
import { hashtagsOf } from './hashtags-of.function.js';
import { localTimeOf } from './local-time-of.function.js';
import { patternBucketOf } from './pattern-bucket-of.function.js';
import { textLengthStepOf } from './text-length-step-of.function.js';
import { textLengthSteps } from './text-length-steps.function.js';

type Groups = Map<string, Array<Nullable<number>>>;

const add = (groups: Groups, key: string, value: Nullable<number>): void => {
  const values = groups.get(key) ?? [];
  values.push(value);
  groups.set(key, values);
};

/** feste Schlüssel in fester Reihenfolge, auch ohne Beiträge */
const bucketsOf = (
  keys: ReadonlyArray<string>,
  groups: Groups,
): Array<PatternBucket> => {
  return keys.map((key) => patternBucketOf(key, groups.get(key) ?? []));
};

const range = (from: number, count: number): Array<string> => {
  return Array.from({ length: count }, (_, index) => `${from + index}`);
};

export const patternsOf = (
  entries: ReadonlyArray<PatternEntry>,
): PostPatterns => {
  const weekday: Groups = new Map();
  const hour: Groups = new Map();
  const textLength: Groups = new Map();
  const hashtag: Groups = new Map();

  for (const entry of entries) {
    const time = localTimeOf(entry.post.published_at);
    add(weekday, `${time.weekday}`, entry.value);
    add(hour, `${time.hour}`, entry.value);
    add(textLength, textLengthStepOf(entry.post.caption), entry.value);
    for (const tag of hashtagsOf(entry.post.caption)) {
      add(hashtag, `${REPORT_PATTERNS.HASHTAG_PREFIX}${tag}`, entry.value);
    }
  }

  const weekdays = Object.keys(REPORT_TIME.WEEKDAYS).length;
  return {
    weekday: bucketsOf(range(1, weekdays), weekday),
    hour: bucketsOf(range(0, REPORT_TIME.HOURS_PER_DAY), hour),
    text_length: bucketsOf(textLengthSteps(), textLength),
    hashtag: [...hashtag.entries()]
      .map(([key, values]) => patternBucketOf(key, values))
      .filter((bucket) => bucket.posts >= REPORT_PATTERNS.MIN_HASHTAG_POSTS)
      .sort((a, b) => b.posts - a.posts || a.key.localeCompare(b.key)),
  };
};
