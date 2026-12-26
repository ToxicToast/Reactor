import type { UseCase } from '@toxictoast/shared-application';
import {
  restockNeedOf,
  type ItemDetailRepository,
  type ItemRepository,
  type ShoppingEntryRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import type { ShoppingList, ShoppingSuggestion } from '../../data/index.js';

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

    const suggestions: Array<ShoppingSuggestion> = items
      .map((item) => {
        const count = stock.get(item.id) ?? 0;
        return {
          item_id: item.id,
          title: item.title,
          category_id: item.category_id,
          stock: count,
          min_sku: item.min_sku,
          max_sku: item.max_sku,
          needed: restockNeedOf(item, count),
        };
      })
      .filter((suggestion) => suggestion.needed > 0)
      .sort((left, right) => left.title.localeCompare(right.title));

    return Result.ok({ suggestions, entries });
  }
}
