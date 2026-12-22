import { finiteNumberOf } from './finite-number-of.function.js';
import { stringListOf } from './string-list-of.function.js';
import { trimmedTextOf } from './trimmed-text-of.function.js';

describe('trimmedTextOf', () => {
  it('trims text and turns empty text and other values into null', () => {
    expect(trimmedTextOf('  Cola ')).toBe('Cola');
    expect(trimmedTextOf('   ')).toBeNull();
    expect(trimmedTextOf(42)).toBeNull();
    expect(trimmedTextOf(undefined)).toBeNull();
  });
});

describe('finiteNumberOf', () => {
  it('reads numbers and numeric text', () => {
    expect(finiteNumberOf(1.5)).toBe(1.5);
    expect(finiteNumberOf(' 1500 ')).toBe(1500);
  });

  it('turns everything else into null', () => {
    expect(finiteNumberOf('')).toBeNull();
    expect(finiteNumberOf('viel')).toBeNull();
    expect(finiteNumberOf(Number.NaN)).toBeNull();
    expect(finiteNumberOf(null)).toBeNull();
  });
});

describe('stringListOf', () => {
  it('keeps only the texts of a list', () => {
    expect(stringListOf(['en:beverages', 3, 'en:sodas'])).toEqual([
      'en:beverages',
      'en:sodas',
    ]);
    expect(stringListOf('en:beverages')).toEqual([]);
  });
});
