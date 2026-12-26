import type { Anemic } from '@toxictoast/shared-kernel';
import type { OpenFoodFactsProductData } from '../data/index.js';
import type { OpenFoodFactsProductId } from '../types/index.js';

/** ein Produkt aus Open Food Facts, zwischengespeichert je EAN */
export interface OpenFoodFactsProductAnemic
  extends Anemic<OpenFoodFactsProductId>, OpenFoodFactsProductData {
  /** wann die Daten zuletzt bei Open Food Facts geholt wurden */
  readonly fetched_at: Date;
}
