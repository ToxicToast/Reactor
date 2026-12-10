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
import { createTitledEditor, ensureTitleFree } from '../../functions/index.js';

/** Inzwischen kann ein anderer Eintrag denselben Titel tragen; dann bleibt der gelöschte gelöscht. */
export class RestoreTitledUseCase<TId extends Id<string>> implements UseCase<
  TitledIdInput<TId>,
  TitledAnemic<TId>
> {
  private readonly editor: AggregateEditor<
    TitledAnemic<TId>,
    TitledDomain<TId>
  >;

  constructor(
    private readonly factory: TitledFactory<TId>,
    private readonly repository: TitledRepository<TId>,
    persistence: DomainPersistence,
  ) {
    this.editor = createTitledEditor(factory, repository, persistence);
  }

  execute(input: TitledIdInput<TId>): Promise<Result<TitledAnemic<TId>>> {
    return this.editor.change(
      input.id,
      (domain, anemic) => {
        domain.restore();
        return ensureTitleFree(
          this.repository,
          this.factory.label,
          anemic.title,
          input.id,
        );
      },
      INCLUDING_DELETED,
    );
  }
}
