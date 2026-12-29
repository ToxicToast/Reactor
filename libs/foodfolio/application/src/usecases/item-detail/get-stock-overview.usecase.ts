import type { UseCase } from '@toxictoast/shared-application';
import type {
  ItemDetailRepository,
  ItemRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import type { ItemStockLevel } from '../../data/index.js';
import { stockLevelsOf } from '../../functions/index.js';

/** alle Items mit Bestand in einem Aufruf, z. B. für einen Rezept-Abgleich */
export class GetStockOverviewUseCase implements UseCase<
  void,
  Array<ItemStockLevel>
> {
  constructor(
    private readonly items: ItemRepository,
    private readonly details: ItemDetailRepository,
  ) {}

  async execute(): Promise<Result<Array<ItemStockLevel>>> {
    const [items, stock] = await Promise.all([
      this.items.findList(),
      this.details.countInStock(),
    ]);
    return Result.ok(stockLevelsOf(items, stock));
  }
}
