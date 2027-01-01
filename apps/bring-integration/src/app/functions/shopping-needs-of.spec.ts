import type { Item } from '@toxictoast/contracts-grpc';
import { shoppingNeedsOf } from './shopping-needs-of.function.js';

const CREATED_AT = '2026-12-29T12:00:00.000Z';

const MONSTER: Item = {
  id: 'item-1',
  title: 'Monster Energy',
  category_id: 'category-1',
  min_sku: 4,
  max_sku: 16,
  variants: [
    {
      id: 'variant-old',
      packaging_id: 'packaging-bottle',
      title: 'Alt',
      amount: 500,
      unit: 'ml',
      eans: [],
      created_at: CREATED_AT,
      deleted_at: CREATED_AT,
    },
    {
      id: 'variant-1',
      packaging_id: 'packaging-can',
      title: 'Ultra White',
      amount: 500,
      unit: 'ml',
      eans: [],
      created_at: CREATED_AT,
    },
  ],
  created_at: CREATED_AT,
};

const PACKAGINGS = [
  { id: 'packaging-can', title: 'Dose', created_at: CREATED_AT },
  { id: 'packaging-bottle', title: 'Flasche', created_at: CREATED_AT },
];

describe('shoppingNeedsOf', () => {
  it('names suggestions and entries and takes the packaging of the first live variant', () => {
    const needs = shoppingNeedsOf(
      {
        suggestions: [
          {
            item_id: 'item-1',
            title: 'Monster Energy',
            category_id: 'category-1',
            stock: 0,
            min_sku: 4,
            max_sku: 16,
            needed: 16,
          },
        ],
        entries: [
          {
            id: 'entry-1',
            item_id: 'item-1',
            quantity: 2,
            created_at: CREATED_AT,
          },
          {
            id: 'entry-2',
            title: 'Zimt',
            quantity: 1,
            created_at: CREATED_AT,
          },
          {
            id: 'entry-3',
            item_id: 'item-unknown',
            quantity: 1,
            created_at: CREATED_AT,
          },
        ],
      },
      [MONSTER],
      PACKAGINGS,
    );

    expect(needs).toEqual([
      { name: 'Monster Energy', quantity: 16, packaging: 'Dose' },
      { name: 'Monster Energy', quantity: 2, packaging: 'Dose' },
      { name: 'Zimt', quantity: 1, packaging: null },
    ]);
  });
});
