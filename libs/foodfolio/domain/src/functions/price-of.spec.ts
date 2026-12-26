import { priceOf } from './price-of.function.js';

describe('priceOf', () => {
  it.each([null, 0, 1.29, 0.1, 19.99])('accepts %s', (price) => {
    expect(priceOf(price).value).toBe(price);
  });

  it.each([-0.01, 1.299, Number.NaN, Number.POSITIVE_INFINITY])(
    'refuses %s',
    (price) => {
      expect(priceOf(price).isFailure).toBe(true);
    },
  );
});
