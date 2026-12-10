import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { WarehouseEvents } from '../events/index.js';
import { WarehouseFactory } from '../factories/index.js';

const NOW = new Date('2026-12-08T12:00:00Z');

describe('TitledDomain', () => {
  const factory = new WarehouseFactory(createUuidTestContext(NOW));

  it('creates a trimmed entry and raises created', () => {
    const warehouse = factory.createDomain({ title: '  Aldi Süd ' }).value;

    expect(warehouse.toAnemic().title).toBe('Aldi Süd');
    expect(warehouse.toEvents().map((event) => event.event_name)).toEqual([
      WarehouseEvents.CREATED.name,
    ]);
  });

  it('refuses empty and overlong titles', () => {
    expect(factory.createDomain({ title: '   ' }).isFailure).toBe(true);
    expect(factory.createDomain({ title: 'x'.repeat(101) }).isFailure).toBe(
      true,
    );
  });

  it('renames only on change and never once deleted', () => {
    const warehouse = factory.createDomain({ title: 'Rewe' }).value;
    warehouse.toEvents();

    expect(warehouse.rename('Rewe').isSuccess).toBe(true);
    expect(warehouse.toEvents()).toHaveLength(0);

    expect(warehouse.rename('Rewe City').isSuccess).toBe(true);
    expect(warehouse.toAnemic().title).toBe('Rewe City');

    warehouse.delete();
    expect(warehouse.rename('Rewe Center').error.code).toBe('CONFLICT');
  });

  it('deletes and restores once each', () => {
    const warehouse = factory.createDomain({ title: 'Lidl' }).value;
    warehouse.toEvents();

    warehouse.delete();
    warehouse.delete();
    warehouse.restore();

    expect(warehouse.toEvents().map((event) => event.event_name)).toEqual([
      WarehouseEvents.DELETED.name,
      WarehouseEvents.RESTORED.name,
    ]);
    expect(warehouse.toAnemic().deleted_at).toBeNull();
  });
});
