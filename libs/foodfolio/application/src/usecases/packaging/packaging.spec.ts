import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import {
  PackagingFactory,
  type PackagingId,
} from '@toxictoast/foodfolio-domain';
import { InMemoryPackagingRepository } from '../../testing/index.js';
import { CreatePackagingUseCase } from './create-packaging.usecase.js';
import { GetPackagingUseCase } from './get-packaging.usecase.js';

describe('packaging use cases', () => {
  const repository = new InMemoryPackagingRepository();
  const create = new CreatePackagingUseCase(
    new PackagingFactory(
      createUuidTestContext(new Date('2026-12-12T12:00:00Z')),
    ),
    repository,
    new DomainPersistence(new InMemoryOutbox(), new ImmediateUnitOfWork()),
  );
  const get = new GetPackagingUseCase(repository);

  it('names the packaging in conflicts and when it is missing', async () => {
    await create.execute({ title: 'Flasche' });

    expect((await create.execute({ title: 'flasche' })).error.message).toBe(
      'Packaging "Flasche" already exists',
    );
    expect(
      (await get.execute({ id: 'missing' as PackagingId })).error.message,
    ).toContain('Packaging');
  });
});
