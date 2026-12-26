import type { ItemDetailStatuses } from '../constants/index.js';

export type ItemDetailStatus =
  (typeof ItemDetailStatuses)[keyof typeof ItemDetailStatuses];
