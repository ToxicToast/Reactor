import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { LocationEvents } from '../events/index.js';
import { LocationFactory } from './location.factory.js';

describe('LocationFactory', () => {
  const factory = new LocationFactory(
    createUuidTestContext(new Date('2026-12-13T12:00:00Z')),
  );

  it('creates a trimmed location under the location topic', () => {
    const location = factory.createDomain({
      title: '  Gefriertruhe ',
      parent_id: null,
      freezer: true,
    }).value;

    expect(location.toAnemic()).toEqual(
      expect.objectContaining({ title: 'Gefriertruhe', freezer: true }),
    );
    expect(location.toEvents()).toEqual([
      expect.objectContaining({
        event_namespace: LocationEvents.CREATED.namespace,
        event_name: LocationEvents.CREATED.name,
      }),
    ]);
  });

  it('refuses an empty title', () => {
    expect(
      factory.createDomain({ title: '  ', parent_id: null, freezer: false })
        .isFailure,
    ).toBe(true);
  });
});
