import type { UseCase } from '@toxictoast/shared-application';
import { Result, type Id } from '@toxictoast/shared-kernel';
import type {
  TitledAnemic,
  TitledRepository,
} from '@toxictoast/foodfolio-domain';
import type { ListTitledInput } from '../../data/index.js';

export class ListTitledUseCase<TId extends Id<string>> implements UseCase<
  ListTitledInput,
  Array<TitledAnemic<TId>>
> {
  constructor(private readonly repository: TitledRepository<TId>) {}

  async execute(
    input: ListTitledInput,
  ): Promise<Result<Array<TitledAnemic<TId>>>> {
    return Result.ok(
      await this.repository.findList(
        input.limit,
        input.offset,
        input.withDeleted,
      ),
    );
  }
}
