import { bringArticlesOf } from './bring-articles-of.function.js';

describe('bringArticlesOf', () => {
  it('writes the quantity with the packaging, or the quantity alone', () => {
    const articles = bringArticlesOf([
      { name: 'Monster Energy', quantity: 16, packaging: 'Dose' },
      { name: 'Zimt', quantity: 1, packaging: null },
    ]);

    expect(articles).toEqual([
      { name: 'Monster Energy', specification: '16 Dose' },
      { name: 'Zimt', specification: '1' },
    ]);
  });

  it('adds up needs with the same name', () => {
    const articles = bringArticlesOf([
      { name: 'Monster Energy', quantity: 16, packaging: 'Dose' },
      { name: ' Monster Energy ', quantity: 2, packaging: null },
    ]);

    expect(articles).toEqual([
      { name: 'Monster Energy', specification: '18 Dose' },
    ]);
  });
});
