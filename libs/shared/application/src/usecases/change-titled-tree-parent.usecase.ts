import {
  HierarchyService,
  Result,
  type TitledTreeAnemic,
  type TitledTreeDomain,
  type TitledTreeRepository,
} from '@toxictoast/shared-kernel';
import type { ChangeTitledTreeParentInput } from '../data/index.js';
import { ensureTitleFreeUnder } from '../functions/index.js';
import type { AggregateFactory, UseCase } from '../interfaces/index.js';
import { AggregateEditor, type DomainPersistence } from '../services/index.js';

/** umhängen: der neue Elternteil muss existieren, darf nicht darunter liegen, und der Titel muss dort frei sein */
export abstract class ChangeTitledTreeParentUseCase<
  TAnemic extends TitledTreeAnemic,
  TDomain extends TitledTreeDomain<TAnemic>,
> implements UseCase<ChangeTitledTreeParentInput<TAnemic['id']>, TAnemic> {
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

  async execute(
    input: ChangeTitledTreeParentInput<TAnemic['id']>,
  ): Promise<Result<TAnemic>> {
    const parent = await this.hierarchy.validateParent(
      input.parent_id,
      input.id,
    );
    if (parent.isFailure) {
      return Result.fail(parent.error);
    }

    return this.editor.change(input.id, async (domain) => {
      const moved = await this.applyMove(domain, input);
      if (moved.isFailure) {
        return moved;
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

  /** Entitäten, die beim Umhängen etwas vom Elternteil übernehmen, überschreiben nur diesen Schritt */
  protected applyMove(
    domain: TDomain,
    input: ChangeTitledTreeParentInput<TAnemic['id']>,
  ): Result<void> | Promise<Result<void>> {
    return domain.changeParent(input.parent_id);
  }
}
