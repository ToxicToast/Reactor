import { defineDomainEvents } from '../functions/index.js';
import { TITLED } from '../constants/index.js';
import type {
  TitledTreeAnemic,
  TitledTreeEventPayload,
} from '../interfaces/index.js';
import { createUuidTestContext } from '../testing/index.js';
import type { Id } from '../types/index.js';
import { TitledTreeDomain } from './titled-tree-domain.abstract.js';

type ShelfId = Id<'Shelf'>;
type ShelfAnemic = TitledTreeAnemic<ShelfId>;

const ShelfEvents = defineDomainEvents('test.shelf', 1, TITLED.EVENT_NAMES);

class ShelfDomain extends TitledTreeDomain<ShelfAnemic> {
  protected readonly events = ShelfEvents;
  protected readonly messages = {
    DELETED: 'Shelf is deleted',
    OWN_PARENT: 'Shelf cannot be its own parent',
  };

  protected override toEventPayload(): TitledTreeEventPayload<ShelfId> {
    return this.titledTreePayload();
  }
}

const NOW = new Date('2026-12-13T12:00:00Z');
const ctx = createUuidTestContext(NOW);

const shelf = (parentId: ShelfId | null = null): ShelfDomain => {
  return new ShelfDomain(
    {
      id: 'shelf-1' as ShelfId,
      title: 'Regal',
      parent_id: parentId,
      created_at: NOW,
      updated_at: null,
      deleted_at: null,
    },
    ctx,
  );
};

describe('TitledTreeDomain', () => {
  it('moves below another parent and carries it in the payload', () => {
    const domain = shelf();

    expect(domain.changeParent('shelf-2' as ShelfId).isSuccess).toBe(true);
    expect(domain.toAnemic().parent_id).toBe('shelf-2');
    expect(domain.toEvents()).toEqual([
      expect.objectContaining({
        event_name: ShelfEvents.UPDATED.name,
        payload: expect.objectContaining({ parent_id: 'shelf-2' }),
      }),
    ]);
  });

  it('raises nothing when the parent stays the same', () => {
    const domain = shelf('shelf-2' as ShelfId);

    domain.changeParent('shelf-2' as ShelfId);

    expect(domain.toEvents()).toHaveLength(0);
  });

  it('refuses to become its own parent', () => {
    const result = shelf().changeParent('shelf-1' as ShelfId);

    expect(result.error.code).toBe('VALIDATION');
  });

  it('refuses to move a deleted entry', () => {
    const domain = shelf();
    domain.delete();

    expect(domain.changeParent(null).error.code).toBe('CONFLICT');
  });
});
