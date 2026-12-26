import type { Optional } from '@toxictoast/shared-types';

export interface UpdateTitledInput<TId extends string = string> {
  readonly id: TId;
  readonly title: string;
}

export interface TitledIdInput<TId extends string = string> {
  readonly id: TId;
  readonly withDeleted?: Optional<boolean>;
}

export interface ListTitledInput {
  readonly limit?: Optional<number>;
  readonly offset?: Optional<number>;
  readonly withDeleted?: Optional<boolean>;
}
