import type { Nullable } from '@toxictoast/shared-types';
import type { TitledRow } from './titled-row.interface.js';

export interface TitledTreeRow extends TitledRow {
  parent_id: Nullable<string>;
}
