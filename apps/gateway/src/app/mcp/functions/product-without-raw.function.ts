import type { OpenFoodFactsProduct } from '@toxictoast/contracts-grpc';
import type { Optional } from '@toxictoast/shared-types';

/** das vollständige OFF-JSON würde Claudes Kontext fluten; die festen Felder reichen */
export const productWithoutRaw = (
  product: Optional<OpenFoodFactsProduct>,
): Optional<Omit<OpenFoodFactsProduct, 'raw'>> => {
  if (!product) {
    return undefined;
  }
  const { raw: _raw, ...rest } = product;
  return rest;
};
