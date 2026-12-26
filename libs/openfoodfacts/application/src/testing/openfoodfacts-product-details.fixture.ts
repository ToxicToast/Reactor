import type {
  OpenFoodFactsNutriments,
  OpenFoodFactsProductDetails,
} from '@toxictoast/openfoodfacts-domain';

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

export const openFoodFactsProductDetails = (
  name: string,
): OpenFoodFactsProductDetails => {
  return {
    name,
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
    raw: { product_name: name },
  };
};
