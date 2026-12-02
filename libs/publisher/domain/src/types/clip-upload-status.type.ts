import type { ClipUploadStatuses } from '../constants/index.js';

export type ClipUploadStatus =
  (typeof ClipUploadStatuses)[keyof typeof ClipUploadStatuses];
