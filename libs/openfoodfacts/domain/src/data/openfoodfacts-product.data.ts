import type { Nullable } from '@toxictoast/shared-types';

/** Nährwerte je Bezugsgröße; fehlt ein Wert bei Open Food Facts, steht null */
export interface OpenFoodFactsNutriments {
  readonly energy_kcal: Nullable<number>;
  readonly fat: Nullable<number>;
  readonly saturated_fat: Nullable<number>;
  readonly carbohydrates: Nullable<number>;
  readonly sugars: Nullable<number>;
  readonly fiber: Nullable<number>;
  readonly proteins: Nullable<number>;
  readonly salt: Nullable<number>;
}

/** was ein Abruf bei Open Food Facts liefert */
export interface OpenFoodFactsProductDetails {
  readonly name: Nullable<string>;
  readonly brand: Nullable<string>;
  /** wie auf der Packung, z. B. "1,5 l" */
  readonly quantity: Nullable<string>;
  readonly amount: Nullable<number>;
  readonly unit: Nullable<string>;
  readonly serving_size: Nullable<string>;
  readonly image_url: Nullable<string>;
  readonly nutriscore_grade: Nullable<string>;
  readonly nova_group: Nullable<number>;
  readonly nutriments_100g: OpenFoodFactsNutriments;
  readonly nutriments_serving: OpenFoodFactsNutriments;
  readonly categories: ReadonlyArray<string>;
  readonly allergens: ReadonlyArray<string>;
  /** das vollständige Produkt, wie Open Food Facts es liefert */
  readonly raw: Readonly<Record<string, unknown>>;
}

export interface OpenFoodFactsProductData extends OpenFoodFactsProductDetails {
  readonly ean: string;
}
