import type {
  Repository,
  Result,
  TitledAnemic,
  TitledDomain,
} from '@toxictoast/shared-kernel';
import { INCLUDING_DELETED } from '../constants/index.js';
import type { TitledIdInput } from '../data/index.js';
import type { AggregateFactory, UseCase } from '../interfaces/index.js';
import { AggregateEditor, type DomainPersistence } from '../services/index.js';

export abstract class DeleteTitledUseCase<
  TAnemic extends TitledAnemic,
  TDomain extends TitledDomain<TAnemic, object>,
> implements UseCase<TitledIdInput<TAnemic['id']>, TAnemic> {
  private readonly editor: AggregateEditor<TAnemic, TDomain>;

  constructor(
    name: string,
    factory: AggregateFactory<TAnemic, TDomain>,
    repository: Repository<TAnemic>,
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
      (domain) => domain.delete(),
      INCLUDING_DELETED,
    );
  }
}
