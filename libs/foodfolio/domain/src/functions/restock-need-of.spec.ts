import { restockNeedOf } from './restock-need-of.function.js';

describe('restockNeedOf', () => {
  it.each([
    [1, 2, 6, 5],
    [0, 2, 6, 6],
    [2, 2, 6, 0],
    [0, 0, 0, 0],
  ])('stock %i with min %i and max %i needs %i', (stock, min, max, needed) => {
    expect(restockNeedOf({ min_sku: min, max_sku: max }, stock)).toBe(needed);
  });
});
