import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { ShoppingEntryEvents } from '../events/index.js';
import { ShoppingEntryFactory } from '../factories/index.js';
import type { ItemId } from '../types/index.js';

const NOW = new Date('2026-12-21T12:00:00Z');
const factory = new ShoppingEntryFactory(createUuidTestContext(NOW));

describe('ShoppingEntryDomain', () => {
  it('creates a free text entry with a trimmed title', () => {
    const entry = factory.createDomain({
      title: '  Backpapier ',
      item_id: null,
      quantity: 1,
    }).value;

    expect(entry.toAnemic()).toEqual(
      expect.objectContaining({
        title: 'Backpapier',
        item_id: null,
        done_at: null,
      }),
    );
  });

  it('refuses an entry with both or none of title and item', () => {
    expect(
      factory.createDomain({
        title: 'Cola',
        item_id: 'item-1' as ItemId,
        quantity: 1,
      }).error.code,
    ).toBe('VALIDATION');
    expect(
      factory.createDomain({ title: '  ', item_id: null, quantity: 1 }).error
        .code,
    ).toBe('VALIDATION');
  });

  it('checks and unchecks an entry once each', () => {
    const entry = factory.createDomain({
      title: null,
      item_id: 'item-1' as ItemId,
      quantity: 2,
    }).value;
    entry.toEvents();

    entry.check();
    entry.check();
    entry.uncheck();

    expect(entry.toEvents().map((event) => event.event_name)).toEqual([
      ShoppingEntryEvents.CHECKED.name,
      ShoppingEntryEvents.UNCHECKED.name,
    ]);
  });

  it('switches from an item to free text', () => {
    const entry = factory.createDomain({
      title: null,
      item_id: 'item-1' as ItemId,
      quantity: 2,
    }).value;

    entry.update({ title: 'Cola light', item_id: null, quantity: 3 });

    expect(entry.toAnemic()).toEqual(
      expect.objectContaining({
        title: 'Cola light',
        item_id: null,
        quantity: 3,
      }),
    );
  });
});
