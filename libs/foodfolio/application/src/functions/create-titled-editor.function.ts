import {
  AggregateEditor,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type { Id } from '@toxictoast/shared-kernel';
import type {
  TitledAnemic,
  TitledDomain,
  TitledFactory,
  TitledRepository,
} from '@toxictoast/foodfolio-domain';

export const createTitledEditor = <TId extends Id<string>>(
  factory: TitledFactory<TId>,
  repository: TitledRepository<TId>,
  persistence: DomainPersistence,
): AggregateEditor<TitledAnemic<TId>, TitledDomain<TId>> => {
  return new AggregateEditor<TitledAnemic<TId>, TitledDomain<TId>>(
    factory.label,
    factory,
    repository,
    persistence,
  );
};
