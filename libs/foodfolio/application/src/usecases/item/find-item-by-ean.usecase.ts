import type { UseCase } from '@toxictoast/shared-application';
import type { ItemAnemic, ItemRepository } from '@toxictoast/foodfolio-domain';
import { NotFoundError, Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { FindItemByEanInput } from '../../data/index.js';

/** der Scan: zur EAN das Item, dessen aktive Variante sie trägt */
export class FindItemByEanUseCase implements UseCase<
  FindItemByEanInput,
  ItemAnemic
> {
  constructor(private readonly items: ItemRepository) {}

  async execute(input: FindItemByEanInput): Promise<Result<ItemAnemic>> {
    const ean = input.ean.trim();
    const item = await this.items.findByEan(ean);
    if (!item) {
      return Result.fail(new NotFoundError(FOODFOLIO_NAMES.ITEM, ean));
    }
    return Result.ok(item);
  }
}
