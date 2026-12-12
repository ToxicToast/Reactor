import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { PackagingEvents } from '../events/index.js';
import { PackagingFactory } from './packaging.factory.js';

describe('PackagingFactory', () => {
  const factory = new PackagingFactory(
    createUuidTestContext(new Date('2026-12-12T12:00:00Z')),
  );

  it('creates a trimmed packaging under the packaging topic', () => {
    const packaging = factory.createDomain({ title: '  Flasche ' }).value;

    expect(packaging.toAnemic().title).toBe('Flasche');
    expect(packaging.toEvents()).toEqual([
      expect.objectContaining({
        event_namespace: PackagingEvents.CREATED.namespace,
        event_name: PackagingEvents.CREATED.name,
      }),
    ]);
  });

  it('refuses an empty title', () => {
    expect(factory.createDomain({ title: '  ' }).isFailure).toBe(true);
  });
});
