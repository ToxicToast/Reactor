export const OPENFOODFACTS_API = {
  BASE_URL: 'https://world.openfoodfacts.org',
  PRODUCT_PATH: 'api/v2/product',
  JSON_SUFFIX: '.json',
  JSON_CONTENT_TYPE: 'application/json',
  /** status im Body: 1 heißt gefunden */
  FOUND_STATUS: 1,
  /** brands ist eine kommagetrennte Liste, die erste ist die Marke */
  BRAND_SEPARATOR: ',',
} as const;
