import type { ClipStatuses } from '../constants/index.js';

export type ClipStatus = (typeof ClipStatuses)[keyof typeof ClipStatuses];
