import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { openFoodFactsProductDetails } from '@toxictoast/openfoodfacts-application/testing';
import { OpenFoodFactsProductFactory } from '@toxictoast/openfoodfacts-domain';
import { OpenFoodFactsProductMapper } from './openfoodfacts-product.mapper.js';

const mapper = new OpenFoodFactsProductMapper();
const factory = new OpenFoodFactsProductFactory(
  createUuidTestContext(new Date('2026-12-21T12:00:00Z')),
);

describe('OpenFoodFactsProductMapper', () => {
  it('spreads the nutriments into columns and back', () => {
    const anemic = factory
      .createDomain({
        ...openFoodFactsProductDetails('Coca-Cola Zero'),
        ean: '5449000131805',
      })
      .value.toAnemic();

    const row = mapper.toRow(anemic);

    expect(row.energy_kcal_100g).toBe(0.3);
    expect(row.energy_kcal_serving).toBe(0.8);
    expect(row.fiber_100g).toBeNull();
    expect(mapper.toAnemic(row)).toEqual(anemic);
  });
});
