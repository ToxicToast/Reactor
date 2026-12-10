import type { Id } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';

export interface TitledEventPayload<TId extends Id<string>> {
  readonly id: TId;
  readonly title: string;
  readonly created_at: Date;
  readonly updated_at: Nullable<Date>;
  readonly deleted_at: Nullable<Date>;
}
