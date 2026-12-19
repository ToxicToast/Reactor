import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { ItemDetailStatuses } from '../constants/index.js';
import { ItemDetailEvents } from '../events/index.js';
import { ItemDetailFactory } from '../factories/index.js';
import type { ItemId, ItemVariantId, LocationId } from '../types/index.js';
import type { ItemDetailDomain } from './item-detail.domain.js';

const NOW = new Date('2026-12-18T12:00:00Z');
const factory = new ItemDetailFactory(createUuidTestContext(NOW));

const bottle = (): ItemDetailDomain => {
  const detail = factory.createDomain({
    item_id: 'item-1' as ItemId,
    variant_id: 'variant-1' as ItemVariantId,
    location_id: 'keller' as LocationId,
    warehouse_id: null,
    price: 1.29,
    art_no: '  4711 ',
    returnable: true,
    purchased_at: NOW,
    expires_at: null,
  }).value;
  detail.toEvents();
  return detail;
};

describe('ItemDetailDomain', () => {
  it('starts in stock with a trimmed article number', () => {
    const detail = factory.createDomain({
      item_id: 'item-1' as ItemId,
      variant_id: 'variant-1' as ItemVariantId,
      location_id: 'keller' as LocationId,
      warehouse_id: null,
      price: null,
      art_no: ' ',
      returnable: false,
      purchased_at: NOW,
      expires_at: null,
    }).value;

    expect(detail.toAnemic().art_no).toBeNull();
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
    expect(detail.transfer('kueche' as LocationId).error.code).toBe('CONFLICT');
    expect(detail.discard().error.code).toBe('CONFLICT');
  });

  it('moves a bottle to another location once', () => {
    const detail = bottle();

    detail.transfer('kueche' as LocationId);
    detail.transfer('kueche' as LocationId);

    expect(detail.toEvents().map((event) => event.event_name)).toEqual([
      ItemDetailEvents.TRANSFERRED.name,
    ]);
  });

  it('refuses a price with more than two decimals', () => {
    const result = factory.createDomain({
      item_id: 'item-1' as ItemId,
      variant_id: 'variant-1' as ItemVariantId,
      location_id: 'keller' as LocationId,
      warehouse_id: null,
      price: 1.299,
      art_no: null,
      returnable: false,
      purchased_at: NOW,
      expires_at: null,
    });

    expect(result.error.code).toBe('VALIDATION');
  });
});
