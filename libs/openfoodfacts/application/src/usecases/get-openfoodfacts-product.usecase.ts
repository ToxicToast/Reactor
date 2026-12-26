import type {
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import type {
  OpenFoodFactsProductAnemic,
  OpenFoodFactsProductFactory,
  OpenFoodFactsProductRepository,
} from '@toxictoast/openfoodfacts-domain';
import { Result } from '@toxictoast/shared-kernel';
import type { OpenFoodFactsEanInput } from '../data/index.js';
import { fetchOpenFoodFactsProduct } from '../functions/index.js';
import type { OpenFoodFactsSource } from '../interfaces/index.js';

/** erst der Cache, sonst einmal bei Open Food Facts holen und speichern */
export class GetOpenFoodFactsProductUseCase implements UseCase<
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
    const cached = await this.products.findByEan(ean);
    if (cached) {
      return Result.ok(cached);
    }
    return fetchOpenFoodFactsProduct(
      ean,
      null,
      this.factory,
      this.products,
      this.source,
      this.persistence,
    );
  }
}
