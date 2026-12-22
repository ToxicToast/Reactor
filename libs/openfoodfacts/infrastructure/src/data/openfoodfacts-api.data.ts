/** ein Produkt, wie Open Food Facts es liefert; alle Felder können fehlen oder anders aussehen */
export interface OpenFoodFactsApiProduct {
  readonly product_name?: unknown;
  readonly product_name_de?: unknown;
  readonly brands?: unknown;
  readonly quantity?: unknown;
  readonly product_quantity?: unknown;
  readonly product_quantity_unit?: unknown;
  readonly serving_size?: unknown;
  readonly image_front_url?: unknown;
  readonly image_url?: unknown;
  readonly nutriscore_grade?: unknown;
  readonly nova_group?: unknown;
  readonly nutriments?: Readonly<Record<string, unknown>>;
  readonly categories_tags?: unknown;
  readonly allergens_tags?: unknown;
  readonly [key: string]: unknown;
}

export interface OpenFoodFactsApiResponse {
  readonly status?: number;
  readonly product?: OpenFoodFactsApiProduct;
}
