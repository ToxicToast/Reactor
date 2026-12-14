import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { ItemEvents } from '../events/index.js';
import type { CategoryId } from '../types/index.js';
import { ItemFactory } from './item.factory.js';

describe('ItemFactory', () => {
  const factory = new ItemFactory(
    createUuidTestContext(new Date('2026-12-14T12:00:00Z')),
  );

  it('creates a trimmed item without variants under the item topic', () => {
    const item = factory.createDomain({
      title: '  Cola ',
      category_id: 'cat-1' as CategoryId,
      min_sku: 2,
      max_sku: 6,
    }).value;

    expect(item.toAnemic()).toEqual(
      expect.objectContaining({
        title: 'Cola',
        min_sku: 2,
        max_sku: 6,
        variants: [],
      }),
    );
    expect(item.toEvents()).toEqual([
      expect.objectContaining({
        event_namespace: ItemEvents.CREATED.namespace,
        event_name: ItemEvents.CREATED.name,
      }),
    ]);
  });

  it('refuses a min above the max', () => {
    const result = factory.createDomain({
      title: 'Cola',
      category_id: 'cat-1' as CategoryId,
      min_sku: 7,
      max_sku: 6,
    });

    expect(result.error.code).toBe('VALIDATION');
  });
});
