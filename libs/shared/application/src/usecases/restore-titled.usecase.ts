import type {
  Result,
  TitledAnemic,
  TitledDomain,
  TitledRepository,
} from '@toxictoast/shared-kernel';
import { INCLUDING_DELETED } from '../constants/index.js';
import type { TitledIdInput } from '../data/index.js';
import { ensureTitleFree } from '../functions/index.js';
import type { AggregateFactory, UseCase } from '../interfaces/index.js';
import { AggregateEditor, type DomainPersistence } from '../services/index.js';

/** Inzwischen kann ein anderer Eintrag denselben Titel tragen; dann bleibt der gelöschte gelöscht. */
export abstract class RestoreTitledUseCase<
  TAnemic extends TitledAnemic,
  TDomain extends TitledDomain<TAnemic, object>,
> implements UseCase<TitledIdInput<TAnemic['id']>, TAnemic> {
  private readonly editor: AggregateEditor<TAnemic, TDomain>;

  constructor(
    private readonly name: string,
    factory: AggregateFactory<TAnemic, TDomain>,
    private readonly repository: TitledRepository<TAnemic>,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<TAnemic, TDomain>(
      name,
      factory,
      repository,
      persistence,
    );
  }

  execute(input: TitledIdInput<TAnemic['id']>): Promise<Result<TAnemic>> {
    return this.editor.change(
      input.id,
      (domain, anemic) => {
        domain.restore();
        return ensureTitleFree(
          this.repository,
          this.name,
          anemic.title,
          input.id,
        );
      },
      INCLUDING_DELETED,
    );
  }
}
