import type { Nullable } from '@toxictoast/shared-types';
import type { Id } from '../types/index.js';
import type { TitledEventPayload } from './titled-event-payload.interface.js';

export interface TitledTreeEventPayload<
  TId extends Id<string> = Id<string>,
> extends TitledEventPayload<TId> {
  readonly parent_id: Nullable<TId>;
}
