import { isValidEan } from './is-valid-ean.function.js';

describe('isValidEan', () => {
  it.each(['4006381333931', '96385074', '036000291452'])(
    'accepts %s',
    (ean) => {
      expect(isValidEan(ean)).toBe(true);
    },
  );

  it.each(['4006381333932', '1234567', '12345678901234', '40063813339a1', ''])(
    'refuses %s',
    (ean) => {
      expect(isValidEan(ean)).toBe(false);
    },
  );
});
