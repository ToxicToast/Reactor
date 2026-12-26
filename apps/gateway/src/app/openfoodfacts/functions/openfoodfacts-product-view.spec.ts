import type { OpenFoodFactsProduct } from '@toxictoast/contracts-grpc';
import { openfoodfactsProductResponseView } from './openfoodfacts-product-response-view.function.js';

const product = (raw: string): OpenFoodFactsProduct => {
  return {
    id: '0192f3a0-0000-7000-8000-000000000f01',
    ean: '5449000131805',
    name: 'Coca-Cola Zero',
    nutriments_100g: { energy_kcal: 0.3 },
    nutriments_serving: {},
    categories: [],
    allergens: [],
    raw,
    fetched_at: '2026-12-26T12:00:00.000Z',
    created_at: '2026-12-26T12:00:00.000Z',
  };
};

describe('openfoodfactsProductResponseView', () => {
  it('turns raw back into an object', () => {
    const view = openfoodfactsProductResponseView({
      product: product('{"product_name":"Coca-Cola Zero"}'),
    });

    expect(view.product?.raw).toEqual({ product_name: 'Coca-Cola Zero' });
    expect(view.product?.name).toBe('Coca-Cola Zero');
  });

  it('keeps broken raw json visible', () => {
    const view = openfoodfactsProductResponseView({
      product: product('{kaputt'),
    });

    expect(view.product?.raw).toEqual({ unparsable: '{kaputt' });
  });
});
