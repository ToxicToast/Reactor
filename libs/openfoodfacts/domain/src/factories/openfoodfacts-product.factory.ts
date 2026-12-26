import {
  EAN_MESSAGES,
  isValidEan,
  Result,
  ValidationError,
  type DomainContext,
  type Factory,
} from '@toxictoast/shared-kernel';
import type { OpenFoodFactsProductAnemic } from '../anemics/index.js';
import type { OpenFoodFactsProductData } from '../data/index.js';
import { OpenFoodFactsProductDomain } from '../domains/index.js';

export class OpenFoodFactsProductFactory implements Factory<
  OpenFoodFactsProductAnemic,
  OpenFoodFactsProductDomain,
  OpenFoodFactsProductData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: OpenFoodFactsProductAnemic): OpenFoodFactsProductDomain {
    return new OpenFoodFactsProductDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: OpenFoodFactsProductDomain): OpenFoodFactsProductAnemic {
    return domain.toAnemic();
  }

  createDomain(
    data: OpenFoodFactsProductData,
  ): Result<OpenFoodFactsProductDomain> {
    const ean = data.ean.trim();
    if (!isValidEan(ean)) {
      return Result.fail(new ValidationError(EAN_MESSAGES.INVALID));
    }

    const now = this.ctx.date.now();
    return Result.ok(
      new OpenFoodFactsProductDomain(
        {
          ...data,
          id: this.ctx.id.generate<'OpenFoodFactsProduct'>(),
          ean,
          fetched_at: now,
          created_at: now,
          updated_at: null,
          deleted_at: null,
        },
        this.ctx,
      ),
    );
  }
}
