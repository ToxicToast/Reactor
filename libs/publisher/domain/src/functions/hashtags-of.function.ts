import type { Nullable } from '@toxictoast/shared-types';
import { REPORT_PATTERNS } from '../constants/index.js';

/** klein geschrieben und je Beitrag nur einmal; #Warhammer und #warhammer sind derselbe */
export const hashtagsOf = (text: Nullable<string>): Array<string> => {
  if (text === null) {
    return [];
  }
  const found = new Set<string>();
  for (const match of text.matchAll(REPORT_PATTERNS.HASHTAG)) {
    found.add(match[1].toLowerCase());
  }
  return [...found];
};
