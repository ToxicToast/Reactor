import type { TitledTreeEventPayload } from '@toxictoast/shared-kernel';
import type { LocationId } from '../types/index.js';

export interface LocationEventPayload extends TitledTreeEventPayload<LocationId> {
  readonly freezer: boolean;
}
