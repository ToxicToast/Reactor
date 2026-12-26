import { InMemoryTitledRepository } from '@toxictoast/shared-application/testing';
import type { ItemAnemic, ItemRepository } from '@toxictoast/foodfolio-domain';
import type { Nullable } from '@toxictoast/shared-types';

export class InMemoryItemRepository
  extends InMemoryTitledRepository<ItemAnemic>
  implements ItemRepository
{
  async findByEan(ean: string): Promise<Nullable<ItemAnemic>> {
    return (
      [...this.items.values()].find((item) => {
        return (
          item.deleted_at === null &&
          item.variants.some((variant) => {
            return variant.deleted_at === null && variant.eans.includes(ean);
          })
        );
      }) ?? null
    );
  }
}
