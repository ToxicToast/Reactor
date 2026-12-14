import type { Nullable } from '@toxictoast/shared-types';

export interface ChangeTitledTreeParentInput<TId extends string = string> {
  readonly id: TId;
  readonly parent_id: Nullable<TId>;
}
