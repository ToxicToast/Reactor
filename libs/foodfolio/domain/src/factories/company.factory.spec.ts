import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { CompanyEvents } from '../events/index.js';
import { CompanyFactory } from './company.factory.js';

describe('CompanyFactory', () => {
  const factory = new CompanyFactory(
    createUuidTestContext(new Date('2026-12-12T12:00:00Z')),
  );

  it('creates a trimmed brand under the company topic', () => {
    const company = factory.createDomain({ title: '  Milka ' }).value;

    expect(company.toAnemic().title).toBe('Milka');
    expect(company.toEvents()).toEqual([
      expect.objectContaining({
        event_namespace: CompanyEvents.CREATED.namespace,
        event_name: CompanyEvents.CREATED.name,
      }),
    ]);
  });

  it('refuses an empty title', () => {
    expect(factory.createDomain({ title: '  ' }).isFailure).toBe(true);
  });
});
