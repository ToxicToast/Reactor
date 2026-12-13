import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { CategoryEvents } from '../events/index.js';
import type { CategoryId } from '../types/index.js';
import { CategoryFactory } from './category.factory.js';

describe('CategoryFactory', () => {
  const factory = new CategoryFactory(
    createUuidTestContext(new Date('2026-12-13T12:00:00Z')),
  );

  it('creates a trimmed category below its parent under the category topic', () => {
    const category = factory.createDomain({
      title: '  Softdrinks ',
      parent_id: 'parent-1' as CategoryId,
    }).value;

    expect(category.toAnemic()).toEqual(
      expect.objectContaining({ title: 'Softdrinks', parent_id: 'parent-1' }),
    );
    expect(category.toEvents()).toEqual([
      expect.objectContaining({
        event_namespace: CategoryEvents.CREATED.namespace,
        event_name: CategoryEvents.CREATED.name,
      }),
    ]);
  });

  it('refuses an empty title', () => {
    expect(
      factory.createDomain({ title: '  ', parent_id: null }).isFailure,
    ).toBe(true);
  });
});
