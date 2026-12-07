import type { ClipTargetStatuses } from '../constants/index.js';

export type ClipTargetStatus =
  (typeof ClipTargetStatuses)[keyof typeof ClipTargetStatuses];
