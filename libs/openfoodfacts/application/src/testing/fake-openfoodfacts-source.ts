import type { OpenFoodFactsProductDetails } from '@toxictoast/openfoodfacts-domain';
import type { Nullable } from '@toxictoast/shared-types';
import type { OpenFoodFactsSource } from '../interfaces/index.js';

export class FakeOpenFoodFactsSource implements OpenFoodFactsSource {
  readonly products = new Map<string, OpenFoodFactsProductDetails>();
  /** jede EAN, die abgefragt wurde, in Reihenfolge */
  readonly requested: Array<string> = [];

  async product(ean: string): Promise<Nullable<OpenFoodFactsProductDetails>> {
    this.requested.push(ean);
    return this.products.get(ean) ?? null;
  }
}
