import { InMemoryRepository } from '@toxictoast/shared-application/testing';
import type {
  OpenFoodFactsProductAnemic,
  OpenFoodFactsProductRepository,
} from '@toxictoast/openfoodfacts-domain';
import type { Nullable } from '@toxictoast/shared-types';

export class InMemoryOpenFoodFactsProductRepository
  extends InMemoryRepository<OpenFoodFactsProductAnemic>
  implements OpenFoodFactsProductRepository
{
  async findByEan(ean: string): Promise<Nullable<OpenFoodFactsProductAnemic>> {
    return (
      [...this.items.values()].find((product) => {
        return product.ean === ean && product.deleted_at === null;
      }) ?? null
    );
  }
}
