import type { TitledPayloadV1 } from './titled.payload.js';

export interface BlogTagPayloadV1 extends TitledPayloadV1 {
  readonly slug: string;
}
