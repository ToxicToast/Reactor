import { BaseDomain } from '@toxictoast/shared-kernel';
import type { OpenFoodFactsProductAnemic } from '../anemics/index.js';
import type { OpenFoodFactsProductDetails } from '../data/index.js';

export class OpenFoodFactsProductDomain extends BaseDomain<OpenFoodFactsProductAnemic> {
  /** übernimmt einen neuen Abruf; die EAN bleibt */
  refresh(details: OpenFoodFactsProductDetails): void {
    const ean = this.state.ean;
    Object.assign(this.state, details);
    this.state.ean = ean;
    this.state.fetched_at = this.ctx.date.now();
    this.touch();
  }
}
