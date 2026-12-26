export const OpenFoodFactsPermission = {
  /** Produkt zu einer EAN lesen; holt es beim ersten Mal von Open Food Facts */
  PRODUCT_READ: 'openfoodfacts.product.read',
  /** Produkt neu bei Open Food Facts holen */
  PRODUCT_WRITE: 'openfoodfacts.product.write',
} as const;
