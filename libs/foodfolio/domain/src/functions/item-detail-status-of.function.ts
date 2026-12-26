import type { ItemDetailAnemic } from '../anemics/index.js';
import { ItemDetailStatuses } from '../constants/index.js';
import type { ItemDetailStatus } from '../types/index.js';

export const itemDetailStatusOf = (
  detail: Pick<ItemDetailAnemic, 'opened_at' | 'consumed_at' | 'discarded_at'>,
): ItemDetailStatus => {
  if (detail.discarded_at !== null) {
    return ItemDetailStatuses.DISCARDED;
  }
  if (detail.consumed_at !== null) {
    return ItemDetailStatuses.CONSUMED;
  }
  if (detail.opened_at !== null) {
    return ItemDetailStatuses.OPENED;
  }
  return ItemDetailStatuses.IN_STOCK;
};
