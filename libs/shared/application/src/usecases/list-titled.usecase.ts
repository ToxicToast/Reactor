import {
  Result,
  type Repository,
  type TitledAnemic,
} from '@toxictoast/shared-kernel';
import type { ListTitledInput } from '../data/index.js';
import type { UseCase } from '../interfaces/index.js';

export abstract class ListTitledUseCase<
  TAnemic extends TitledAnemic,
> implements UseCase<ListTitledInput, Array<TAnemic>> {
  constructor(private readonly repository: Repository<TAnemic>) {}

  async execute(input: ListTitledInput): Promise<Result<Array<TAnemic>>> {
    return Result.ok(
      await this.repository.findList(
        input.limit,
        input.offset,
        input.withDeleted,
      ),
    );
  }
}
