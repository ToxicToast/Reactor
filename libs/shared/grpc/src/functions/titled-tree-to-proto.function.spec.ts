import type { Id } from '@toxictoast/shared-kernel';
import { titledTreeToProto } from './titled-tree-to-proto.function.js';

describe('titledTreeToProto', () => {
  const node = {
    id: 'id-2' as Id<'Shelf'>,
    title: 'Fach',
    created_at: new Date('2026-12-14T12:00:00Z'),
    updated_at: null,
    deleted_at: null,
  };

  it('maps the parent and leaves a root without one', () => {
    expect(
      titledTreeToProto({ ...node, parent_id: 'id-1' as Id<'Shelf'> })
        .parent_id,
    ).toBe('id-1');
    expect(titledTreeToProto({ ...node, parent_id: null }).parent_id).toBe(
      undefined,
    );
  });
});
