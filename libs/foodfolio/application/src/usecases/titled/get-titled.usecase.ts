import type { UseCase } from '@toxictoast/shared-application';
import { NotFoundError, Result, type Id } from '@toxictoast/shared-kernel';
import type {
  TitledAnemic,
  TitledRepository,
} from '@toxictoast/foodfolio-domain';
import type { TitledIdInput } from '../../data/index.js';

export class GetTitledUseCase<TId extends Id<string>> implements UseCase<
  TitledIdInput<TId>,
  TitledAnemic<TId>
> {
  constructor(
    private readonly repository: TitledRepository<TId>,
    private readonly label: string,
  ) {}

  async execute(input: TitledIdInput<TId>): Promise<Result<TitledAnemic<TId>>> {
    const anemic = await this.repository.findById(input.id, input.withDeleted);
    if (!anemic) {
      return Result.fail(new NotFoundError(this.label, input.id));
    }
    return Result.ok(anemic);
  }
}
