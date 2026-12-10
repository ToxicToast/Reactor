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
import { InMemoryTitledRepository } from '../../testing/index.js';
import { CreateTitledUseCase } from './create-titled.usecase.js';
import { DeleteTitledUseCase } from './delete-titled.usecase.js';
import { GetTitledUseCase } from './get-titled.usecase.js';
import { ListTitledUseCase } from './list-titled.usecase.js';
import { RestoreTitledUseCase } from './restore-titled.usecase.js';
import { UpdateTitledUseCase } from './update-titled.usecase.js';

describe('titled use cases', () => {
  let repository: InMemoryTitledRepository<WarehouseId>;
  let create: CreateTitledUseCase<WarehouseId>;
  let update: UpdateTitledUseCase<WarehouseId>;
  let remove: DeleteTitledUseCase<WarehouseId>;
  let restore: RestoreTitledUseCase<WarehouseId>;
  let get: GetTitledUseCase<WarehouseId>;
  let list: ListTitledUseCase<WarehouseId>;

  beforeEach(() => {
    const factory = new WarehouseFactory(
      createUuidTestContext(new Date('2026-12-08T12:00:00Z')),
    );
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    repository = new InMemoryTitledRepository<WarehouseId>();
    create = new CreateTitledUseCase(factory, repository, persistence);
    update = new UpdateTitledUseCase(factory, repository, persistence);
    remove = new DeleteTitledUseCase(factory, repository, persistence);
    restore = new RestoreTitledUseCase(factory, repository, persistence);
    get = new GetTitledUseCase(repository, factory.label);
    list = new ListTitledUseCase(repository);
  });

  it('refuses a second entry with the same title in any case', async () => {
    expect((await create.execute({ title: 'Aldi' })).isSuccess).toBe(true);

    const twice = await create.execute({ title: 'ALDI' });

    expect(twice.error.code).toBe('CONFLICT');
  });

  it('renames, but not onto the title of another entry', async () => {
    const aldi = (await create.execute({ title: 'Aldi' })).value;
    await create.execute({ title: 'Rewe' });

    expect(
      (await update.execute({ id: aldi.id, title: 'Aldi Süd' })).value.title,
    ).toBe('Aldi Süd');
    expect(
      (await update.execute({ id: aldi.id, title: 'rewe' })).error.code,
    ).toBe('CONFLICT');
  });

  it('hides deleted entries and frees their title until restored', async () => {
    const lidl = (await create.execute({ title: 'Lidl' })).value;
    await remove.execute({ id: lidl.id });

    expect(await list.execute({})).toEqual(
      expect.objectContaining({ value: [] }),
    );
    expect((await get.execute({ id: lidl.id })).error.code).toBe('NOT_FOUND');
    expect(
      (await get.execute({ id: lidl.id, withDeleted: true })).value.title,
    ).toBe('Lidl');

    await create.execute({ title: 'Lidl' });
    expect((await restore.execute({ id: lidl.id })).error.code).toBe(
      'CONFLICT',
    );
  });
});
