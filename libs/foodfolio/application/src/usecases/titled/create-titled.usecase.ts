import {
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import { Result, type Id } from '@toxictoast/shared-kernel';
import type {
  TitledAnemic,
  TitledData,
  TitledFactory,
  TitledRepository,
} from '@toxictoast/foodfolio-domain';
import { ensureTitleFree } from '../../functions/index.js';

export class CreateTitledUseCase<TId extends Id<string>> implements UseCase<
  TitledData,
  TitledAnemic<TId>
> {
  constructor(
    private readonly factory: TitledFactory<TId>,
    private readonly repository: TitledRepository<TId>,
    private readonly persistence: DomainPersistence,
  ) {}

  async execute(data: TitledData): Promise<Result<TitledAnemic<TId>>> {
    const created = this.factory.createDomain(data);
    if (created.isFailure) {
      return Result.fail(created.error);
    }

    const free = await ensureTitleFree(
      this.repository,
      this.factory.label,
      created.value.toAnemic().title,
    );
    if (free.isFailure) {
      return Result.fail(free.error);
    }
    return this.persistence.persist(created.value, this.repository);
  }
}
