import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { LocationEvents } from '../events/index.js';
import type { LocationId } from '../types/index.js';
import { LocationDomain } from './location.domain.js';

const NOW = new Date('2026-12-13T12:00:00Z');

const location = (freezer: boolean): LocationDomain => {
  return new LocationDomain(
    {
      id: 'loc-1' as LocationId,
      title: 'Schublade 1',
      parent_id: null,
      freezer,
      created_at: NOW,
      updated_at: null,
      deleted_at: null,
    },
    createUuidTestContext(NOW),
  );
};

describe('LocationDomain', () => {
  it('switches the freezer and carries it in the payload', () => {
    const domain = location(false);

    expect(domain.setFreezer(true, false).isSuccess).toBe(true);
    expect(domain.toEvents()).toEqual([
      expect.objectContaining({
        event_name: LocationEvents.UPDATED.name,
        payload: expect.objectContaining({ freezer: true }),
      }),
    ]);
  });

  it('stays frozen below a frozen parent', () => {
    const result = location(true).setFreezer(false, true);

    expect(result.error.code).toBe('CONFLICT');
  });

  it('takes the freezer over when moved below a frozen parent', () => {
    const domain = location(false);

    domain.changeParentBelow('truhe' as LocationId, true);

    expect(domain.toAnemic()).toEqual(
      expect.objectContaining({ parent_id: 'truhe', freezer: true }),
    );
  });

  it('keeps its own freezer when moved below a normal parent', () => {
    const domain = location(true);

    domain.changeParentBelow('keller' as LocationId, false);

    expect(domain.toAnemic().freezer).toBe(true);
  });
});
