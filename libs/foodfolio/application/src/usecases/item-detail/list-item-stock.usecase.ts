import type { UseCase } from '@toxictoast/shared-application';
import type {
  ItemDetailAnemic,
  ItemDetailRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import type { ListItemStockInput } from '../../data/index.js';

/** der Bestand eines Items: offene Packungen, die zuerst ablaufenden vorn */
export class ListItemStockUseCase implements UseCase<
  ListItemStockInput,
  Array<ItemDetailAnemic>
> {
  constructor(private readonly details: ItemDetailRepository) {}

  async execute(
    input: ListItemStockInput,
  ): Promise<Result<Array<ItemDetailAnemic>>> {
    return Result.ok(await this.details.findInStock(input.item_id));
  }
}
