import {
  HierarchyService,
  type Result,
  type TitledTreeAnemic,
  type TitledTreeDomain,
  type TitledTreeRepository,
} from '@toxictoast/shared-kernel';
import { INCLUDING_DELETED } from '../constants/index.js';
import type { TitledIdInput } from '../data/index.js';
import { ensureTitleFreeUnder } from '../functions/index.js';
import type { AggregateFactory, UseCase } from '../interfaces/index.js';
import { AggregateEditor, type DomainPersistence } from '../services/index.js';

/** wiederherstellen nur von oben nach unten, und nur wenn der Titel unter dem Elternteil noch frei ist */
export abstract class RestoreTitledTreeUseCase<
  TAnemic extends TitledTreeAnemic,
  TDomain extends TitledTreeDomain<TAnemic>,
> implements UseCase<TitledIdInput<TAnemic['id']>, TAnemic> {
  private readonly editor: AggregateEditor<TAnemic, TDomain>;
  private readonly hierarchy: HierarchyService<TAnemic>;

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
    this.hierarchy = new HierarchyService<TAnemic>(repository, name);
  }

  execute(input: TitledIdInput<TAnemic['id']>): Promise<Result<TAnemic>> {
    return this.editor.change(
      input.id,
      async (domain, anemic) => {
        const parent = await this.hierarchy.validateRestore(anemic);
        if (parent.isFailure) {
          return parent;
        }
        domain.restore();
        return ensureTitleFreeUnder(
          this.repository,
          this.name,
          anemic.parent_id,
          anemic.title,
          input.id,
        );
      },
      INCLUDING_DELETED,
    );
  }
}
