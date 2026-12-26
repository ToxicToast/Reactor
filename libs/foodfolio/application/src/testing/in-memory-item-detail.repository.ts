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
    return this.inStock()
      .filter((detail) => detail.item_id === itemId)
      .sort((left, right) => {
        return (
          (left.expires_at?.getTime() ?? Number.POSITIVE_INFINITY) -
          (right.expires_at?.getTime() ?? Number.POSITIVE_INFINITY)
        );
      });
  }

  async countInStock(): Promise<ReadonlyMap<ItemId, number>> {
    const counts = new Map<ItemId, number>();
    for (const detail of this.inStock()) {
      counts.set(detail.item_id, (counts.get(detail.item_id) ?? 0) + 1);
    }
    return counts;
  }

  async findExpiringUntil(until: Date): Promise<Array<ItemDetailAnemic>> {
    return this.inStock().filter((detail) => {
      return (
        detail.expires_at !== null &&
        detail.expires_at.getTime() <= until.getTime() &&
        detail.expired_warned_at === null
      );
    });
  }

  private inStock(): Array<ItemDetailAnemic> {
    return [...this.items.values()].filter((detail) => {
      return (
        detail.deleted_at === null &&
        detail.consumed_at === null &&
        detail.discarded_at === null
      );
    });
  }
}
