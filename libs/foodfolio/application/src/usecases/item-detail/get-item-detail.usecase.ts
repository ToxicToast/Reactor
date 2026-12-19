import type { UseCase } from '@toxictoast/shared-application';
import type {
  ItemDetailAnemic,
  ItemDetailRepository,
} from '@toxictoast/foodfolio-domain';
import { NotFoundError, Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { ItemDetailIdInput } from '../../data/index.js';

export class GetItemDetailUseCase implements UseCase<
  ItemDetailIdInput,
  ItemDetailAnemic
> {
  constructor(private readonly details: ItemDetailRepository) {}

  async execute(input: ItemDetailIdInput): Promise<Result<ItemDetailAnemic>> {
    const detail = await this.details.findById(input.id, input.withDeleted);
    if (!detail) {
      return Result.fail(
        new NotFoundError(FOODFOLIO_NAMES.ITEM_DETAIL, input.id),
      );
    }
    return Result.ok(detail);
  }
}
