import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { Units } from '../constants/index.js';
import type { ItemVariantData } from '../data/index.js';
import { ItemEvents } from '../events/index.js';
import { ItemFactory } from '../factories/index.js';
import type { CategoryId, ItemVariantId } from '../types/index.js';
import type { ItemDomain } from './item.domain.js';

const factory = new ItemFactory(
  createUuidTestContext(new Date('2026-12-14T12:00:00Z')),
);

const variant = (
  title: string,
  eans: ReadonlyArray<string> = [],
): ItemVariantData => {
  return {
    company_id: null,
    packaging_id: null,
    title,
    amount: 1.5,
    unit: Units.LITER,
    eans,
  };
};

const cola = (): ItemDomain => {
  const item = factory.createDomain({
    title: 'Cola',
    category_id: 'cat-1' as CategoryId,
    min_sku: 2,
    max_sku: 6,
  }).value;
  item.toEvents();
  return item;
};

describe('ItemDomain', () => {
  it('adds a variant with trimmed values and raises variant_added', () => {
    const item = cola();

    const added = item.addVariant(
      variant('  Zero 1,5 l ', [' 4006381333931 ']),
    );

    expect(added.value).toEqual(
      expect.objectContaining({
        title: 'Zero 1,5 l',
        eans: ['4006381333931'],
        deleted_at: null,
      }),
    );
    expect(item.toEvents().map((event) => event.event_name)).toEqual([
      ItemEvents.VARIANT_ADDED.name,
    ]);
  });

  it('refuses an invalid EAN and a zero amount', () => {
    const item = cola();

    expect(item.addVariant(variant('Zero', ['4006381333932'])).error.code).toBe(
      'VALIDATION',
    );
    expect(item.addVariant({ ...variant('Zero'), amount: 0 }).error.code).toBe(
      'VALIDATION',
    );
  });

  it('refuses a sibling with the same title or EAN', () => {
    const item = cola();
    item.addVariant(variant('Zero', ['4006381333931']));

    expect(item.addVariant(variant('zero')).error.code).toBe('CONFLICT');
    expect(
      item.addVariant(variant('Light', ['4006381333931'])).error.code,
    ).toBe('CONFLICT');
  });

  it('removes a variant softly and frees its title until it comes back', () => {
    const item = cola();
    const zero = item.addVariant(variant('Zero')).value;
    item.removeVariant(zero.id);

    const again = item.addVariant(variant('Zero'));

    expect(again.isSuccess).toBe(true);
    expect(item.restoreVariant(zero.id).error.code).toBe('CONFLICT');
  });

  it('refuses to update a removed variant', () => {
    const item = cola();
    const zero = item.addVariant(variant('Zero')).value;
    item.removeVariant(zero.id);

    expect(item.updateVariant(zero.id, variant('Zero 2')).error.code).toBe(
      'CONFLICT',
    );
  });

  it('reports an unknown variant as NOT_FOUND', () => {
    expect(cola().removeVariant('missing' as ItemVariantId).error.code).toBe(
      'NOT_FOUND',
    );
  });

  it('sets the stock limits and carries them in the payload', () => {
    const item = cola();

    item.setStockLimits({ min_sku: 1, max_sku: 4 });

    expect(item.toEvents()).toEqual([
      expect.objectContaining({
        event_name: ItemEvents.UPDATED.name,
        payload: expect.objectContaining({ min_sku: 1, max_sku: 4 }),
      }),
    ]);
  });
});
