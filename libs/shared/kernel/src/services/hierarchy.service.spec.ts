import type { Optional } from '@toxictoast/shared-types';
import type {
  HierarchicalAnemic,
  HierarchyRepository,
} from '../interfaces/index.js';
import type { Id } from '../types/index.js';
import { HierarchyService } from './hierarchy.service.js';

type NodeId = Id<'Node'>;
type Node = HierarchicalAnemic<NodeId>;

const NOW = new Date('2026-11-06T12:00:00Z');

const id = (value: string): NodeId => value as NodeId;

const node = (value: string, overrides: Partial<Node> = {}): Node => {
  return {
    id: id(value),
    parent_id: null,
    created_at: NOW,
    updated_at: null,
    deleted_at: null,
    ...overrides,
  };
};

describe('HierarchyService', () => {
  let items: Map<NodeId, Node>;
  let service: HierarchyService<Node>;

  const add = (...nodes: Array<Node>): void => {
    for (const item of nodes) {
      items.set(item.id, item);
    }
  };

  const repository = (): HierarchyRepository<Node> => {
    return {
      findById: async (nodeId: NodeId, withDeleted?: Optional<boolean>) => {
        const found = items.get(nodeId) ?? null;
        if (found && !withDeleted && found.deleted_at !== null) {
          return null;
        }
        return found;
      },
      findChildren: async (parentId: NodeId) => {
        return [...items.values()].filter((item) => {
          return item.parent_id === parentId && item.deleted_at === null;
        });
      },
    };
  };

  beforeEach(() => {
    items = new Map();
    service = new HierarchyService(repository(), 'Node');

    // root → child → grandchild
    add(
      node('root'),
      node('child', { parent_id: id('root') }),
      node('grandchild', { parent_id: id('child') }),
    );
  });

  describe('validateParent', () => {
    it('accepts no parent', async () => {
      const result = await service.validateParent(null, id('child'));

      expect(result.isSuccess).toBe(true);
    });

    it('accepts an existing parent for a new node', async () => {
      const result = await service.validateParent(id('root'));

      expect(result.isSuccess).toBe(true);
    });

    it('fails when the parent does not exist', async () => {
      const result = await service.validateParent(id('missing'));

      expect(result.isFailure).toBe(true);
      expect(result.error.code).toBe('NOT_FOUND');
    });

    it('fails when the parent is deleted', async () => {
      add(node('deleted', { deleted_at: NOW }));

      const result = await service.validateParent(id('deleted'));

      expect(result.isFailure).toBe(true);
      expect(result.error.code).toBe('NOT_FOUND');
    });

    it('accepts moving a node below an unrelated branch', async () => {
      add(node('other'));

      const result = await service.validateParent(id('other'), id('child'));

      expect(result.isSuccess).toBe(true);
    });

    it('refuses moving a node below its own child', async () => {
      const result = await service.validateParent(id('child'), id('root'));

      expect(result.isFailure).toBe(true);
      expect(result.error.code).toBe('CONFLICT');
    });

    it('refuses moving a node below its grandchild', async () => {
      const result = await service.validateParent(id('grandchild'), id('root'));

      expect(result.isFailure).toBe(true);
      expect(result.error.code).toBe('CONFLICT');
    });

    it('stops on a corrupted cycle in the data', async () => {
      add(node('a', { parent_id: id('b') }), node('b', { parent_id: id('a') }));
      const shallow = new HierarchyService(repository(), 'Node', 5);

      const result = await shallow.validateParent(id('a'), id('root'));

      expect(result.isFailure).toBe(true);
      expect(result.error.code).toBe('CONFLICT');
    });
  });

  describe('validateRestore', () => {
    it('accepts a root node', async () => {
      const result = await service.validateRestore(node('lonely'));

      expect(result.isSuccess).toBe(true);
    });

    it('accepts a node with an active parent', async () => {
      const result = await service.validateRestore(
        node('orphan', { parent_id: id('root') }),
      );

      expect(result.isSuccess).toBe(true);
    });

    it('refuses a node whose parent is deleted', async () => {
      add(node('gone', { deleted_at: NOW }));

      const result = await service.validateRestore(
        node('orphan', { parent_id: id('gone') }),
      );

      expect(result.isFailure).toBe(true);
      expect(result.error.code).toBe('CONFLICT');
    });
  });

  describe('validateDelete', () => {
    it('accepts a node without children', async () => {
      const result = await service.validateDelete(id('grandchild'));

      expect(result.isSuccess).toBe(true);
    });

    it('refuses a node with active children', async () => {
      const result = await service.validateDelete(id('root'));

      expect(result.isFailure).toBe(true);
      expect(result.error.code).toBe('CONFLICT');
    });

    it('ignores deleted children', async () => {
      add(node('grandchild', { parent_id: id('child'), deleted_at: NOW }));

      const result = await service.validateDelete(id('child'));

      expect(result.isSuccess).toBe(true);
    });
  });
});
