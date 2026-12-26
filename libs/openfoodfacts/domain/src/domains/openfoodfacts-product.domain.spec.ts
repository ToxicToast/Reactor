import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import type {
  OpenFoodFactsNutriments,
  OpenFoodFactsProductData,
} from '../data/index.js';
import { OpenFoodFactsProductFactory } from '../factories/index.js';

const NOW = new Date('2026-12-21T12:00:00Z');
const factory = new OpenFoodFactsProductFactory(createUuidTestContext(NOW));

const nutriments = (energyKcal: number): OpenFoodFactsNutriments => {
  return {
    energy_kcal: energyKcal,
    fat: 0,
    saturated_fat: 0,
    carbohydrates: 0,
    sugars: 0,
    fiber: null,
    proteins: 0,
    salt: 0.02,
  };
};

const data = (
  overrides: Partial<OpenFoodFactsProductData> = {},
): OpenFoodFactsProductData => {
  return {
    ean: ' 5449000131805 ',
    name: 'Coca-Cola Zero',
    brand: 'Coca-Cola',
    quantity: '1,5 l',
    amount: 1500,
    unit: 'ml',
    serving_size: '250 ml',
    image_url: null,
    nutriscore_grade: 'b',
    nova_group: 4,
    nutriments_100g: nutriments(0.3),
    nutriments_serving: nutriments(0.8),
    categories: ['en:beverages'],
    allergens: [],
    raw: { code: '5449000131805' },
    ...overrides,
  };
};

describe('OpenFoodFactsProductDomain', () => {
  it('creates a product with a trimmed EAN and the fetch time', () => {
    const product = factory.createDomain(data()).value.toAnemic();

    expect(product).toEqual(
      expect.objectContaining({
        ean: '5449000131805',
        name: 'Coca-Cola Zero',
        fetched_at: NOW,
        updated_at: null,
      }),
    );
  });

  it('refuses an invalid EAN', () => {
    const result = factory.createDomain(data({ ean: '5449000131806' }));

    expect(result.error.code).toBe('VALIDATION');
  });

  it('takes over a new fetch but keeps the EAN', () => {
    const product = factory.createDomain(data()).value;
    const { ean: _ean, ...details } = data({ name: 'Coca-Cola Zero Zucker' });

    product.refresh(details);

    expect(product.toAnemic()).toEqual(
      expect.objectContaining({
        ean: '5449000131805',
        name: 'Coca-Cola Zero Zucker',
        updated_at: NOW,
      }),
    );
  });
});
