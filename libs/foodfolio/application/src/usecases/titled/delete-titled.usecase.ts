import {
  INCLUDING_DELETED,
  type AggregateEditor,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type { Id, Result } from '@toxictoast/shared-kernel';
import type {
  TitledAnemic,
  TitledDomain,
  TitledFactory,
  TitledRepository,
} from '@toxictoast/foodfolio-domain';
import type { TitledIdInput } from '../../data/index.js';
import { createTitledEditor } from '../../functions/index.js';

export class DeleteTitledUseCase<TId extends Id<string>> implements UseCase<
  TitledIdInput<TId>,
  TitledAnemic<TId>
> {
  private readonly editor: AggregateEditor<
    TitledAnemic<TId>,
    TitledDomain<TId>
  >;

  constructor(
    factory: TitledFactory<TId>,
    repository: TitledRepository<TId>,
    persistence: DomainPersistence,
  ) {
    this.editor = createTitledEditor(factory, repository, persistence);
  }

  execute(input: TitledIdInput<TId>): Promise<Result<TitledAnemic<TId>>> {
    return this.editor.change(
      input.id,
      (domain) => domain.delete(),
      INCLUDING_DELETED,
    );
  }
}
