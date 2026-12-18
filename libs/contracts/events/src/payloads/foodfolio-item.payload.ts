import type { FoodfolioItemVariantPayloadV1 } from './foodfolio-item-variant.payload.js';
import type { TitledPayloadV1 } from './titled.payload.js';

export interface FoodfolioItemPayloadV1 extends TitledPayloadV1 {
  readonly category_id: string;
  readonly min_sku: number;
  readonly max_sku: number;
  readonly variants: ReadonlyArray<FoodfolioItemVariantPayloadV1>;
}
