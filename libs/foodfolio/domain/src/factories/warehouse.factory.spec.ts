import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { WarehouseEvents } from '../events/index.js';
import { WarehouseFactory } from './warehouse.factory.js';

describe('WarehouseFactory', () => {
  const factory = new WarehouseFactory(
    createUuidTestContext(new Date('2026-12-12T12:00:00Z')),
  );

  it('creates a trimmed shop under the warehouse topic', () => {
    const warehouse = factory.createDomain({ title: '  Aldi Süd ' }).value;

    expect(warehouse.toAnemic().title).toBe('Aldi Süd');
    expect(warehouse.toEvents()).toEqual([
      expect.objectContaining({
        event_namespace: WarehouseEvents.CREATED.namespace,
        event_name: WarehouseEvents.CREATED.name,
      }),
    ]);
  });

  it('refuses an empty title', () => {
    expect(factory.createDomain({ title: '  ' }).isFailure).toBe(true);
  });
});
