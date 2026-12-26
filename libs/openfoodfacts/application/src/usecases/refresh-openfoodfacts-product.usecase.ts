import type {
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import type {
  OpenFoodFactsProductAnemic,
  OpenFoodFactsProductFactory,
  OpenFoodFactsProductRepository,
} from '@toxictoast/openfoodfacts-domain';
import type { Result } from '@toxictoast/shared-kernel';
import type { OpenFoodFactsEanInput } from '../data/index.js';
import { fetchOpenFoodFactsProduct } from '../functions/index.js';
import type { OpenFoodFactsSource } from '../interfaces/index.js';

/** holt eine EAN neu, auch wenn sie schon im Cache liegt */
export class RefreshOpenFoodFactsProductUseCase implements UseCase<
  OpenFoodFactsEanInput,
  OpenFoodFactsProductAnemic
> {
  constructor(
    private readonly factory: OpenFoodFactsProductFactory,
    private readonly products: OpenFoodFactsProductRepository,
    private readonly source: OpenFoodFactsSource,
    private readonly persistence: DomainPersistence,
  ) {}

  async execute(
    input: OpenFoodFactsEanInput,
  ): Promise<Result<OpenFoodFactsProductAnemic>> {
    const ean = input.ean.trim();
    return fetchOpenFoodFactsProduct(
      ean,
      await this.products.findByEan(ean),
      this.factory,
      this.products,
      this.source,
      this.persistence,
    );
  }
}
