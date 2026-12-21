import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { ItemDetailStatuses } from '../constants/index.js';
import type { ItemDetailData } from '../data/index.js';
import { ItemDetailEvents } from '../events/index.js';
import { ItemDetailFactory } from '../factories/index.js';
import type { ItemId, ItemVariantId, LocationId } from '../types/index.js';
import type { ItemDetailDomain } from './item-detail.domain.js';

const NOW = new Date('2026-12-18T12:00:00Z');
const factory = new ItemDetailFactory(createUuidTestContext(NOW));

const data = (overrides: Partial<ItemDetailData> = {}): ItemDetailData => {
  return {
    item_id: 'item-1' as ItemId,
    variant_id: 'variant-1' as ItemVariantId,
    location_id: 'keller' as LocationId,
    item_title: 'Cola',
    variant_title: 'Zero 1,5 l',
    location_title: 'Keller',
    warehouse_id: null,
    price: 1.29,
    art_no: '  4711 ',
    returnable: true,
    purchased_at: NOW,
    expires_at: null,
    ...overrides,
  };
};

const bottle = (): ItemDetailDomain => {
  const detail = factory.createDomain(data()).value;
  detail.toEvents();
  return detail;
};

describe('ItemDetailDomain', () => {
  it('starts in stock with a trimmed article number and the titles', () => {
    const detail = factory.createDomain(
      data({ price: null, art_no: ' ', returnable: false }),
    ).value;

    expect(detail.toAnemic()).toEqual(
      expect.objectContaining({
        art_no: null,
        item_title: 'Cola',
        variant_title: 'Zero 1,5 l',
        location_title: 'Keller',
      }),
    );
    expect(detail.toEvents()).toEqual([
      expect.objectContaining({
        event_name: ItemDetailEvents.PURCHASED.name,
        payload: expect.objectContaining({
          status: ItemDetailStatuses.IN_STOCK,
        }),
      }),
    ]);
  });

  it('opens and then consumes a bottle', () => {
    const detail = bottle();

    detail.open();
    detail.consume();

    expect(detail.toEvents().map((event) => event.event_name)).toEqual([
      ItemDetailEvents.OPENED.name,
      ItemDetailEvents.CONSUMED.name,
    ]);
    expect(detail.toAnemic().consumed_at).toEqual(NOW);
  });

  it('refuses to open, move or discard a consumed bottle', () => {
    const detail = bottle();
    detail.consume();

    expect(detail.open().error.code).toBe('CONFLICT');
    expect(detail.transfer('kueche' as LocationId, 'Küche').error.code).toBe(
      'CONFLICT',
    );
    expect(detail.discard().error.code).toBe('CONFLICT');
  });

  it('moves a bottle to another location once and takes its title along', () => {
    const detail = bottle();

    detail.transfer('kueche' as LocationId, 'Küche');
    detail.transfer('kueche' as LocationId, 'Küche');

    expect(detail.toAnemic().location_title).toBe('Küche');
    expect(detail.toEvents().map((event) => event.event_name)).toEqual([
      ItemDetailEvents.TRANSFERRED.name,
    ]);
  });

  it('refuses a price with more than two decimals', () => {
    const result = factory.createDomain(data({ price: 1.299, art_no: null }));

    expect(result.error.code).toBe('VALIDATION');
  });
});
