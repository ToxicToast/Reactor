import type {
  Result,
  TitledAnemic,
  TitledDomain,
  TitledRepository,
} from '@toxictoast/shared-kernel';
import type { UpdateTitledInput } from '../data/index.js';
import { ensureTitleFree } from '../functions/index.js';
import type { AggregateFactory, UseCase } from '../interfaces/index.js';
import { AggregateEditor, type DomainPersistence } from '../services/index.js';

/** umbenennen, aber nicht auf den Titel eines anderen Eintrags */
export abstract class UpdateTitledUseCase<
  TAnemic extends TitledAnemic,
  TDomain extends TitledDomain<TAnemic, object>,
> implements UseCase<UpdateTitledInput<TAnemic['id']>, TAnemic> {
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

  execute(input: UpdateTitledInput<TAnemic['id']>): Promise<Result<TAnemic>> {
    return this.editor.change(input.id, async (domain) => {
      const renamed = domain.rename(input.title);
      if (renamed.isFailure) {
        return renamed;
      }
      return ensureTitleFree(
        this.repository,
        this.name,
        domain.toAnemic().title,
        input.id,
      );
    });
  }
}
