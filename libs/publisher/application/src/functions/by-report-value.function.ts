import {
  reportValueOf,
  type PostReportSort,
} from '@toxictoast/publisher-domain';
import type { PostReport } from '../data/index.js';

/** absteigend; nicht Gemessenes ans Ende, bei Gleichstand der neuere Beitrag zuerst */
export const byReportValue = (sort: PostReportSort) => {
  return (a: PostReport, b: PostReport): number => {
    const left = reportValueOf(a.windows, sort);
    const right = reportValueOf(b.windows, sort);
    if (left !== right) {
      if (left === null) {
        return 1;
      }
      if (right === null) {
        return -1;
      }
      return right - left;
    }
    return b.post.published_at.getTime() - a.post.published_at.getTime();
  };
};
