import { InMemoryRepository } from '@toxictoast/shared-application/testing';
import type {
  ItemId,
  ShoppingEntryAnemic,
  ShoppingEntryRepository,
} from '@toxictoast/foodfolio-domain';

export class InMemoryShoppingEntryRepository
  extends InMemoryRepository<ShoppingEntryAnemic>
  implements ShoppingEntryRepository
{
  async findOpen(): Promise<Array<ShoppingEntryAnemic>> {
    return [...this.items.values()]
      .filter((entry) => entry.deleted_at === null && entry.done_at === null)
      .sort((left, right) => {
        return left.created_at.getTime() - right.created_at.getTime();
      });
  }

  async findOpenByItem(itemId: ItemId): Promise<Array<ShoppingEntryAnemic>> {
    return (await this.findOpen()).filter((entry) => entry.item_id === itemId);
  }
}
