import type { Nullable } from '@toxictoast/shared-types';
import type { Id } from '../types/index.js';
import type { Anemic } from './anemic.interface.js';

/** Ein Eintrag in einem Baum: null heißt Wurzel. */
export interface HierarchicalAnemic<
  TId extends Id<string> = Id<string>,
> extends Anemic<TId> {
  readonly parent_id: Nullable<TId>;
}
