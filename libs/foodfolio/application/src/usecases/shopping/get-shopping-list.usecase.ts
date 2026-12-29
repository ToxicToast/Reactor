import type { UseCase } from '@toxictoast/shared-application';
import {
  restockNeedOf,
  type ItemDetailRepository,
  type ItemRepository,
  type ShoppingEntryRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import type { ShoppingList, ShoppingSuggestion } from '../../data/index.js';
import { stockLevelsOf } from '../../functions/index.js';

/** berechnete Vorschläge aus dem Bestand plus die offenen manuellen Einträge */
export class GetShoppingListUseCase implements UseCase<void, ShoppingList> {
  constructor(
    private readonly items: ItemRepository,
    private readonly details: ItemDetailRepository,
    private readonly entries: ShoppingEntryRepository,
  ) {}

  async execute(): Promise<Result<ShoppingList>> {
    const [items, stock, entries] = await Promise.all([
      this.items.findList(),
      this.details.countInStock(),
      this.entries.findOpen(),
    ]);

    const suggestions: Array<ShoppingSuggestion> = stockLevelsOf(items, stock)
      .map((level) => {
        return {
          ...level,
          needed: restockNeedOf(
            { min_sku: level.min_sku, max_sku: level.max_sku },
            level.stock,
          ),
        };
      })
      .filter((suggestion) => suggestion.needed > 0);

    return Result.ok({ suggestions, entries });
  }
}
