import type { Id } from '@toxictoast/shared-kernel';
import type { Optional } from '@toxictoast/shared-types';

export interface UpdateTitledInput<TId extends Id<string>> {
  readonly id: TId;
  readonly title: string;
}

export interface TitledIdInput<TId extends Id<string>> {
  readonly id: TId;
  readonly withDeleted?: Optional<boolean>;
}

export interface ListTitledInput {
  readonly limit?: Optional<number>;
  readonly offset?: Optional<number>;
  readonly withDeleted?: Optional<boolean>;
}
