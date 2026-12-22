import { productDetailsFromApi } from './product-details-from-api.function.js';

describe('productDetailsFromApi', () => {
  it('takes the German name, the first brand and both nutriment bases', () => {
    const product = {
      product_name: 'Coca-Cola Zero Sugar',
      product_name_de: ' Coca-Cola Zero ',
      brands: 'Coca-Cola, The Coca-Cola Company',
      quantity: '1,5 l',
      product_quantity: '1500',
      product_quantity_unit: 'ml',
      serving_size: '250 ml',
      image_front_url: 'https://images.openfoodfacts.org/cola.jpg',
      nutriscore_grade: 'b',
      nova_group: 4,
      nutriments: {
        'energy-kcal_100g': 0.3,
        'saturated-fat_100g': 0,
        sugars_100g: 0,
        salt_100g: 0.02,
        'energy-kcal_serving': '0.75',
      },
      categories_tags: ['en:beverages', 'en:sodas'],
      allergens_tags: [],
    };

    const details = productDetailsFromApi(product);

    expect(details).toEqual(
      expect.objectContaining({
        name: 'Coca-Cola Zero',
        brand: 'Coca-Cola',
        amount: 1500,
        unit: 'ml',
        image_url: 'https://images.openfoodfacts.org/cola.jpg',
        nova_group: 4,
        categories: ['en:beverages', 'en:sodas'],
        raw: product,
      }),
    );
    expect(details.nutriments_100g).toEqual({
      energy_kcal: 0.3,
      fat: null,
      saturated_fat: 0,
      carbohydrates: null,
      sugars: 0,
      fiber: null,
      proteins: null,
      salt: 0.02,
    });
    expect(details.nutriments_serving.energy_kcal).toBe(0.75);
  });

  it('leaves missing fields empty', () => {
    const details = productDetailsFromApi({});

    expect(details).toEqual(
      expect.objectContaining({
        name: null,
        brand: null,
        amount: null,
        image_url: null,
        categories: [],
        allergens: [],
      }),
    );
    expect(details.nutriments_100g.energy_kcal).toBeNull();
  });
});
