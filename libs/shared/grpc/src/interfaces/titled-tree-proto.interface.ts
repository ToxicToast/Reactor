import type { Optional } from '@toxictoast/shared-types';
import type { TitledProto } from './titled-proto.interface.js';

export interface TitledTreeProto extends TitledProto {
  readonly parent_id: Optional<string>;
}
