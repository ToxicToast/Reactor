import type { TitledTreePayloadV1 } from './titled-tree.payload.js';

export interface FoodfolioLocationPayloadV1 extends TitledTreePayloadV1 {
  readonly freezer: boolean;
}
