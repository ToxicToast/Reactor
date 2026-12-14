import type { Nullable } from '@toxictoast/shared-types';
import type { TitledPayloadV1 } from './titled.payload.js';

export interface TitledTreePayloadV1 extends TitledPayloadV1 {
  readonly parent_id: Nullable<string>;
}
