import type { OpenFoodFactsProduct } from '@toxictoast/contracts-grpc';

/** wie im Proto, nur raw wieder als Objekt */
export interface OpenFoodFactsProductView extends Omit<
  OpenFoodFactsProduct,
  'raw'
> {
  readonly raw: unknown;
}
