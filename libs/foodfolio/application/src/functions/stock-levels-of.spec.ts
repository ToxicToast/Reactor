import type {
  CategoryId,
  ItemAnemic,
  ItemId,
} from '@toxictoast/foodfolio-domain';
import { stockLevelsOf } from './stock-levels-of.function.js';

const item = (id: string, title: string): ItemAnemic => {
  return {
    id: id as ItemId,
    title,
    category_id: 'c-1' as CategoryId,
    min_sku: 4,
    max_sku: 16,
    variants: [],
    created_at: new Date('2026-12-29T12:00:00Z'),
    updated_at: null,
    deleted_at: null,
  };
};

describe('stockLevelsOf', () => {
  it('lists every item with its stock, zero when nothing is in stock, sorted by title', () => {
    const levels = stockLevelsOf(
      [item('i-2', 'Monster Energy'), item('i-1', 'Cola')],
      new Map([['i-2' as ItemId, 3]]),
    );

    expect(levels).toEqual([
      expect.objectContaining({ title: 'Cola', stock: 0 }),
      expect.objectContaining({ title: 'Monster Energy', stock: 3 }),
    ]);
  });
});
