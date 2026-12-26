import {
  HierarchyService,
  Result,
  type Factory,
  type TitledTreeAnemic,
  type TitledTreeData,
  type TitledTreeDomain,
  type TitledTreeRepository,
} from '@toxictoast/shared-kernel';
import { ensureTitleFreeUnder } from '../functions/index.js';
import type { UseCase } from '../interfaces/index.js';
import type { DomainPersistence } from '../services/index.js';

/** anlegen, wenn der Elternteil existiert und der Titel darunter noch frei ist */
export abstract class CreateTitledTreeUseCase<
  TAnemic extends TitledTreeAnemic,
  TDomain extends TitledTreeDomain<TAnemic>,
  TData extends TitledTreeData<TAnemic['id']> = TitledTreeData<TAnemic['id']>,
> implements UseCase<TData, TAnemic> {
  private readonly hierarchy: HierarchyService<TAnemic>;

  constructor(
    private readonly name: string,
    private readonly factory: Factory<TAnemic, TDomain, TData>,
    private readonly repository: TitledTreeRepository<TAnemic>,
    private readonly persistence: DomainPersistence,
  ) {
    this.hierarchy = new HierarchyService<TAnemic>(repository, name);
  }

  async execute(data: TData): Promise<Result<TAnemic>> {
    const parent = await this.hierarchy.validateParent(data.parent_id);
    if (parent.isFailure) {
      return Result.fail(parent.error);
    }

    const created = this.factory.createDomain(data);
    if (created.isFailure) {
      return Result.fail(created.error);
    }

    const anemic = created.value.toAnemic();
    const free = await ensureTitleFreeUnder(
      this.repository,
      this.name,
      anemic.parent_id,
      anemic.title,
    );
    if (free.isFailure) {
      return Result.fail(free.error);
    }
    return this.persistence.persist(created.value, this.repository);
  }
}
