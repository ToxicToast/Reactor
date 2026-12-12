import { defineDomainEvents } from '../functions/index.js';
import type { TitledAnemic, TitledEventPayload } from '../interfaces/index.js';
import { createUuidTestContext } from '../testing/index.js';
import type { Id } from '../types/index.js';
import { TitledDomain } from './titled-domain.abstract.js';

type ShelfId = Id<'Shelf'>;
type ShelfAnemic = TitledAnemic<ShelfId>;

const ShelfEvents = defineDomainEvents('test.shelf', 1, {
  CREATED: 'created',
  UPDATED: 'updated',
  DELETED: 'deleted',
  RESTORED: 'restored',
});

class ShelfDomain extends TitledDomain<ShelfAnemic> {
  protected readonly events = ShelfEvents;
  protected readonly messages = { DELETED: 'Shelf is deleted' };

  protected override toEventPayload(): TitledEventPayload<ShelfId> {
    return this.titledPayload();
  }
}

const NOW = new Date('2026-12-10T12:00:00Z');

const shelf = (): ShelfDomain => {
  const domain = new ShelfDomain(
    {
      id: 'shelf-1' as ShelfId,
      title: 'Keller',
      created_at: NOW,
      updated_at: null,
      deleted_at: null,
    },
    createUuidTestContext(NOW),
  );
  domain.create();
  domain.toEvents();
  return domain;
};

describe('TitledDomain', () => {
  it('renames to a trimmed title and only on change', () => {
    const domain = shelf();

    expect(domain.rename(' Keller ').isSuccess).toBe(true);
    expect(domain.toEvents()).toHaveLength(0);

    expect(domain.rename(' Vorratsraum ').isSuccess).toBe(true);
    expect(domain.toAnemic().title).toBe('Vorratsraum');
    expect(domain.toEvents().map((event) => event.event_name)).toEqual([
      ShelfEvents.UPDATED.name,
    ]);
  });

  it('refuses empty and overlong titles', () => {
    const domain = shelf();

    expect(domain.rename('   ').error.code).toBe('VALIDATION');
    expect(domain.rename('x'.repeat(101)).error.code).toBe('VALIDATION');
  });

  it('refuses renaming once deleted and raises delete and restore once', () => {
    const domain = shelf();

    domain.delete();
    domain.delete();
    expect(domain.rename('Garage').error.code).toBe('CONFLICT');
    domain.restore();

    expect(domain.toEvents().map((event) => event.event_name)).toEqual([
      ShelfEvents.DELETED.name,
      ShelfEvents.RESTORED.name,
    ]);
  });
});
