import type { DomainPersistence } from '@toxictoast/shared-application';
import type {
  OpenFoodFactsProductAnemic,
  OpenFoodFactsProductDomain,
  OpenFoodFactsProductFactory,
  OpenFoodFactsProductRepository,
} from '@toxictoast/openfoodfacts-domain';
import {
  EAN_MESSAGES,
  isValidEan,
  NotFoundError,
  Result,
  ValidationError,
} from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import { OPENFOODFACTS_NAMES } from '../constants/index.js';
import type { OpenFoodFactsSource } from '../interfaces/index.js';

/** holt eine EAN bei Open Food Facts und legt den Cache-Eintrag an oder frischt ihn auf */
export const fetchOpenFoodFactsProduct = async (
  ean: string,
  existing: Nullable<OpenFoodFactsProductAnemic>,
  factory: OpenFoodFactsProductFactory,
  products: OpenFoodFactsProductRepository,
  source: OpenFoodFactsSource,
  persistence: DomainPersistence,
): Promise<Result<OpenFoodFactsProductAnemic>> => {
  /** vor dem Abruf prüfen, damit eine falsche EAN keine Abfrage kostet */
  if (!isValidEan(ean)) {
    return Result.fail(new ValidationError(EAN_MESSAGES.INVALID));
  }

  const details = await source.product(ean);
  if (!details) {
    return Result.fail(new NotFoundError(OPENFOODFACTS_NAMES.PRODUCT, ean));
  }

  let domain: OpenFoodFactsProductDomain;
  if (existing) {
    domain = factory.reconstitute(existing);
    domain.refresh(details);
  } else {
    const created = factory.createDomain({ ...details, ean });
    if (created.isFailure) {
      return Result.fail(created.error);
    }
    domain = created.value;
  }
  return Result.ok(await persistence.save(domain, products));
};
