import type {
  Result,
  TitledTreeAnemic,
  TitledTreeDomain,
  TitledTreeRepository,
} from '@toxictoast/shared-kernel';
import type { UpdateTitledInput } from '../data/index.js';
import { ensureTitleFreeUnder } from '../functions/index.js';
import type { AggregateFactory, UseCase } from '../interfaces/index.js';
import { AggregateEditor, type DomainPersistence } from '../services/index.js';

/** umbenennen, aber nicht auf den Titel eines Geschwisters */
export abstract class UpdateTitledTreeUseCase<
  TAnemic extends TitledTreeAnemic,
  TDomain extends TitledTreeDomain<TAnemic>,
> implements UseCase<UpdateTitledInput<TAnemic['id']>, TAnemic> {
  private readonly editor: AggregateEditor<TAnemic, TDomain>;

  constructor(
    private readonly name: string,
    factory: AggregateFactory<TAnemic, TDomain>,
    private readonly repository: TitledTreeRepository<TAnemic>,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<TAnemic, TDomain>(
      name,
      factory,
      repository,
      persistence,
    );
  }

  execute(input: UpdateTitledInput<TAnemic['id']>): Promise<Result<TAnemic>> {
    return this.editor.change(input.id, async (domain) => {
      const renamed = domain.rename(input.title);
      if (renamed.isFailure) {
        return renamed;
      }
      const anemic = domain.toAnemic();
      return ensureTitleFreeUnder(
        this.repository,
        this.name,
        anemic.parent_id,
        anemic.title,
        input.id,
      );
    });
  }
}
