import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import {
  WarehouseFactory,
  type WarehouseId,
} from '@toxictoast/foodfolio-domain';
import { InMemoryWarehouseRepository } from '../../testing/index.js';
import { CreateWarehouseUseCase } from './create-warehouse.usecase.js';
import { GetWarehouseUseCase } from './get-warehouse.usecase.js';

describe('warehouse use cases', () => {
  const repository = new InMemoryWarehouseRepository();
  const create = new CreateWarehouseUseCase(
    new WarehouseFactory(
      createUuidTestContext(new Date('2026-12-12T12:00:00Z')),
    ),
    repository,
    new DomainPersistence(new InMemoryOutbox(), new ImmediateUnitOfWork()),
  );
  const get = new GetWarehouseUseCase(repository);

  it('names the shop in conflicts and when it is missing', async () => {
    await create.execute({ title: 'Aldi' });

    expect((await create.execute({ title: 'aldi' })).error.message).toBe(
      'Warehouse "Aldi" already exists',
    );
    expect(
      (await get.execute({ id: 'missing' as WarehouseId })).error.message,
    ).toContain('Warehouse');
  });
});
