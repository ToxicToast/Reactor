import type { Repository } from '@toxictoast/shared-kernel';
import type { Nullable } from '@toxictoast/shared-types';
import type { OpenFoodFactsProductAnemic } from '../anemics/index.js';

export interface OpenFoodFactsProductRepository extends Repository<OpenFoodFactsProductAnemic> {
  findByEan(ean: string): Promise<Nullable<OpenFoodFactsProductAnemic>>;
}
