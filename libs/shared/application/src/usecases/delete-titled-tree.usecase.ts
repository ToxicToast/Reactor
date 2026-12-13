import {
  HierarchyService,
  Result,
  type TitledTreeAnemic,
  type TitledTreeDomain,
  type TitledTreeRepository,
} from '@toxictoast/shared-kernel';
import { INCLUDING_DELETED } from '../constants/index.js';
import type { TitledIdInput } from '../data/index.js';
import type { AggregateFactory, UseCase } from '../interfaces/index.js';
import { AggregateEditor, type DomainPersistence } from '../services/index.js';

/** löschen nur von unten nach oben: solange Kinder da sind, bleibt der Eintrag */
export abstract class DeleteTitledTreeUseCase<
  TAnemic extends TitledTreeAnemic,
  TDomain extends TitledTreeDomain<TAnemic>,
> implements UseCase<TitledIdInput<TAnemic['id']>, TAnemic> {
  private readonly editor: AggregateEditor<TAnemic, TDomain>;
  private readonly hierarchy: HierarchyService<TAnemic>;

  constructor(
    name: string,
    factory: AggregateFactory<TAnemic, TDomain>,
    repository: TitledTreeRepository<TAnemic>,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<TAnemic, TDomain>(
      name,
      factory,
      repository,
      persistence,
    );
    this.hierarchy = new HierarchyService<TAnemic>(repository, name);
  }

  async execute(input: TitledIdInput<TAnemic['id']>): Promise<Result<TAnemic>> {
    const childless = await this.hierarchy.validateDelete(input.id);
    if (childless.isFailure) {
      return Result.fail(childless.error);
    }

    return this.editor.change(
      input.id,
      (domain) => domain.delete(),
      INCLUDING_DELETED,
    );
  }
}
