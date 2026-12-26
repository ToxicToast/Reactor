import type { Nullable } from '@toxictoast/shared-types';
import type { Id } from '../types/index.js';
import type { TitledData } from './titled-data.interface.js';

export interface TitledTreeData<
  TId extends Id<string> = Id<string>,
> extends TitledData {
  readonly parent_id: Nullable<TId>;
}
