import { InMemoryRepository } from '@toxictoast/shared-application/testing';
import type {
  ItemDetailAnemic,
  ItemDetailRepository,
  ItemId,
} from '@toxictoast/foodfolio-domain';

export class InMemoryItemDetailRepository
  extends InMemoryRepository<ItemDetailAnemic>
  implements ItemDetailRepository
{
  async findInStock(itemId: ItemId): Promise<Array<ItemDetailAnemic>> {
    return [...this.items.values()]
      .filter((detail) => {
        return (
          detail.item_id === itemId &&
          detail.deleted_at === null &&
          detail.consumed_at === null &&
          detail.discarded_at === null
        );
      })
      .sort((left, right) => {
        return (
          (left.expires_at?.getTime() ?? Number.POSITIVE_INFINITY) -
          (right.expires_at?.getTime() ?? Number.POSITIVE_INFINITY)
        );
      });
  }
}
