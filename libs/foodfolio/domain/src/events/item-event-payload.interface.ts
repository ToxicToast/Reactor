import type { TitledEventPayload } from '@toxictoast/shared-kernel';
import type { ItemVariantAnemic } from '../anemics/index.js';
import type { CategoryId, ItemId } from '../types/index.js';

export interface ItemEventPayload extends TitledEventPayload<ItemId> {
  readonly category_id: CategoryId;
  readonly min_sku: number;
  readonly max_sku: number;
  readonly variants: ReadonlyArray<ItemVariantAnemic>;
}
