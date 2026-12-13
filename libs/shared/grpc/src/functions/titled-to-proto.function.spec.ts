import type { Id } from '@toxictoast/shared-kernel';
import { titledToProto } from './titled-to-proto.function.js';

describe('titledToProto', () => {
  it('maps the dates to ISO and leaves missing ones out', () => {
    expect(
      titledToProto({
        id: 'id-1' as Id<'Shelf'>,
        title: 'Regal',
        created_at: new Date('2026-12-12T12:00:00Z'),
        updated_at: null,
        deleted_at: new Date('2026-12-13T12:00:00Z'),
      }),
    ).toEqual({
      id: 'id-1',
      title: 'Regal',
      created_at: '2026-12-12T12:00:00.000Z',
      updated_at: undefined,
      deleted_at: '2026-12-13T12:00:00.000Z',
    });
  });
});
