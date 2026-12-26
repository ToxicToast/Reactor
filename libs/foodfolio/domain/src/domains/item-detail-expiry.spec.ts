import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { ExpiryNotices } from '../constants/index.js';
import { ItemDetailEvents } from '../events/index.js';
import { ItemDetailFactory } from '../factories/index.js';
import type { ItemId, ItemVariantId, LocationId } from '../types/index.js';
import type { ItemDetailDomain } from './item-detail.domain.js';

const NOW = new Date('2026-12-21T12:00:00Z');
const DAY = 24 * 60 * 60 * 1000;
const factory = new ItemDetailFactory(createUuidTestContext(NOW));

const packageExpiringIn = (days: number | null): ItemDetailDomain => {
  const detail = factory.createDomain({
    item_id: 'item-1' as ItemId,
    variant_id: 'variant-1' as ItemVariantId,
    location_id: 'keller' as LocationId,
    item_title: 'Milch',
    variant_title: '1 l',
    location_title: 'Kühlschrank',
    warehouse_id: null,
    price: null,
    art_no: null,
    returnable: false,
    purchased_at: undefined,
    expires_at: days === null ? null : new Date(NOW.getTime() + days * DAY),
  }).value;
  detail.toEvents();
  return detail;
};

describe('ItemDetailDomain.checkExpiry', () => {
  it('warns once when the package expires within the warning days', () => {
    const detail = packageExpiringIn(2);

    expect(detail.checkExpiry(3)).toBe(ExpiryNotices.EXPIRING);
    expect(detail.checkExpiry(3)).toBeNull();
    expect(detail.toEvents().map((event) => event.event_name)).toEqual([
      ItemDetailEvents.EXPIRING.name,
    ]);
  });

  it('stays quiet while the package lasts longer', () => {
    expect(packageExpiringIn(10).checkExpiry(3)).toBeNull();
  });

  it('reports an expired package once, even after the early warning', () => {
    const detail = packageExpiringIn(-1);

    expect(detail.checkExpiry(3)).toBe(ExpiryNotices.EXPIRED);
    expect(detail.checkExpiry(3)).toBeNull();
    expect(detail.toAnemic().expired_warned_at).toEqual(NOW);
  });

  it('ignores packages without a date or already consumed', () => {
    const consumed = packageExpiringIn(-1);
    consumed.consume();

    expect(packageExpiringIn(null).checkExpiry(3)).toBeNull();
    expect(consumed.checkExpiry(3)).toBeNull();
  });
});
