import { EAN_LENGTHS, EAN_PATTERN } from '../constants/index.js';

/** Ziffern in erlaubter Länge, Prüfziffer nach GS1: von rechts abwechselnd mal 3 und mal 1 */
export const isValidEan = (ean: string): boolean => {
  if (!EAN_PATTERN.test(ean) || !EAN_LENGTHS.includes(ean.length)) {
    return false;
  }

  const digits = [...ean].map(Number);
  const check = digits[digits.length - 1];
  const sum = digits
    .slice(0, -1)
    .reverse()
    .reduce((total, digit, index) => {
      return total + digit * (index % 2 === 0 ? 3 : 1);
    }, 0);
  return (10 - (sum % 10)) % 10 === check;
};
