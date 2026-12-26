import type { ItemDetailAnemic } from '../anemics/index.js';
import type { ItemDetailStatus } from '../types/index.js';

export interface ItemDetailEventPayload extends ItemDetailAnemic {
  readonly status: ItemDetailStatus;
}
