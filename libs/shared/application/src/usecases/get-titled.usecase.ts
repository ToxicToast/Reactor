import {
  NotFoundError,
  Result,
  type Repository,
  type TitledAnemic,
} from '@toxictoast/shared-kernel';
import type { TitledIdInput } from '../data/index.js';
import type { UseCase } from '../interfaces/index.js';

export abstract class GetTitledUseCase<
  TAnemic extends TitledAnemic,
> implements UseCase<TitledIdInput<TAnemic['id']>, TAnemic> {
  constructor(
    private readonly name: string,
    private readonly repository: Repository<TAnemic>,
  ) {}

  async execute(input: TitledIdInput<TAnemic['id']>): Promise<Result<TAnemic>> {
    const anemic = await this.repository.findById(input.id, input.withDeleted);
    if (!anemic) {
      return Result.fail(new NotFoundError(this.name, input.id));
    }
    return Result.ok(anemic);
  }
}
