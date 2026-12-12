import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { CompanyFactory, type CompanyId } from '@toxictoast/foodfolio-domain';
import { InMemoryCompanyRepository } from '../../testing/index.js';
import { CreateCompanyUseCase } from './create-company.usecase.js';
import { GetCompanyUseCase } from './get-company.usecase.js';

describe('company use cases', () => {
  const repository = new InMemoryCompanyRepository();
  const create = new CreateCompanyUseCase(
    new CompanyFactory(createUuidTestContext(new Date('2026-12-12T12:00:00Z'))),
    repository,
    new DomainPersistence(new InMemoryOutbox(), new ImmediateUnitOfWork()),
  );
  const get = new GetCompanyUseCase(repository);

  it('names the brand in conflicts and when it is missing', async () => {
    await create.execute({ title: 'Milka' });

    expect((await create.execute({ title: 'milka' })).error.message).toBe(
      'Company "Milka" already exists',
    );
    expect(
      (await get.execute({ id: 'missing' as CompanyId })).error.message,
    ).toContain('Company');
  });
});
