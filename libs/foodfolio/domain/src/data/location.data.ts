import type { TitledTreeData } from '@toxictoast/shared-kernel';
import type { LocationId } from '../types/index.js';

export interface LocationData extends TitledTreeData<LocationId> {
  readonly freezer: boolean;
}
