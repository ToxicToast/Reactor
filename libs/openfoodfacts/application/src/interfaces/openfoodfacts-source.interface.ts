import type { OpenFoodFactsProductDetails } from '@toxictoast/openfoodfacts-domain';
import type { Nullable } from '@toxictoast/shared-types';

/** Port zu Open Food Facts; null, wenn die EAN dort unbekannt ist */
export interface OpenFoodFactsSource {
  product(ean: string): Promise<Nullable<OpenFoodFactsProductDetails>>;
}
