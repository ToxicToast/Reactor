export const FOODFOLIO_COLUMNS = {
  UNIT_LENGTH: 10,
  /** EAN-13 plus Luft für GTIN-14 */
  EAN_LENGTH: 14,
  /** Euro mit Cent, bis 99.999.999,99 */
  PRICE_PRECISION: 10,
  PRICE_SCALE: 2,
} as const;
