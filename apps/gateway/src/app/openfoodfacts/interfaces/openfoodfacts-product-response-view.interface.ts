import type { Optional } from '@toxictoast/shared-types';
import type { OpenFoodFactsProductView } from './openfoodfacts-product-view.interface.js';

export interface OpenFoodFactsProductResponseView {
  readonly product: Optional<OpenFoodFactsProductView>;
}
