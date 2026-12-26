import {
  Result,
  type Factory,
  type TitledAnemic,
  type TitledData,
  type TitledDomain,
  type TitledRepository,
} from '@toxictoast/shared-kernel';
import { ensureTitleFree } from '../functions/index.js';
import type { UseCase } from '../interfaces/index.js';
import type { DomainPersistence } from '../services/index.js';

/** anlegen, wenn der Titel unter den nicht gelöschten Einträgen noch frei ist */
export abstract class CreateTitledUseCase<
  TAnemic extends TitledAnemic,
  TDomain extends TitledDomain<TAnemic>,
  TData extends TitledData = TitledData,
> implements UseCase<TData, TAnemic> {
  constructor(
    private readonly name: string,
    private readonly factory: Factory<TAnemic, TDomain, TData>,
    private readonly repository: TitledRepository<TAnemic>,
    private readonly persistence: DomainPersistence,
  ) {}

  async execute(data: TData): Promise<Result<TAnemic>> {
    const created = this.factory.createDomain(data);
    if (created.isFailure) {
      return Result.fail(created.error);
    }

    const free = await ensureTitleFree(
      this.repository,
      this.name,
      created.value.toAnemic().title,
    );
    if (free.isFailure) {
      return Result.fail(free.error);
    }
    return this.persistence.persist(created.value, this.repository);
  }
}
