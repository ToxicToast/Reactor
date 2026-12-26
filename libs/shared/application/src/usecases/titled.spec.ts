import {
  defineDomainEvents,
  Result,
  type DomainContext,
  type Factory,
  type Id,
  type TitledAnemic,
  type TitledData,
  type TitledEventPayload,
  TitledDomain,
} from '@toxictoast/shared-kernel';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { DomainPersistence } from '../services/index.js';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
  InMemoryTitledRepository,
} from '../testing/index.js';
import { CreateTitledUseCase } from './create-titled.usecase.js';
import { DeleteTitledUseCase } from './delete-titled.usecase.js';
import { GetTitledUseCase } from './get-titled.usecase.js';
import { ListTitledUseCase } from './list-titled.usecase.js';
import { RestoreTitledUseCase } from './restore-titled.usecase.js';
import { UpdateTitledUseCase } from './update-titled.usecase.js';

type ShelfAnemic = TitledAnemic<Id<'Shelf'>>;

const ShelfEvents = defineDomainEvents('test.shelf', 1, {
  CREATED: 'created',
  UPDATED: 'updated',
  DELETED: 'deleted',
  RESTORED: 'restored',
});

class ShelfDomain extends TitledDomain<ShelfAnemic> {
  protected readonly events = ShelfEvents;
  protected readonly messages = { DELETED: 'Shelf is deleted' };

  protected override toEventPayload(): TitledEventPayload<Id<'Shelf'>> {
    return this.titledPayload();
  }
}

class ShelfFactory implements Factory<ShelfAnemic, ShelfDomain, TitledData> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: ShelfAnemic): ShelfDomain {
    return new ShelfDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: ShelfDomain): ShelfAnemic {
    return domain.toAnemic();
  }

  createDomain(data: TitledData): Result<ShelfDomain> {
    const domain = new ShelfDomain(
      {
        id: this.ctx.id.generate<'Shelf'>(),
        title: data.title.trim(),
        created_at: this.ctx.date.now(),
        updated_at: null,
        deleted_at: null,
      },
      this.ctx,
    );
    domain.create();
    return Result.ok(domain);
  }
}

class InMemoryShelfRepository extends InMemoryTitledRepository<ShelfAnemic> {}
class CreateShelfUseCase extends CreateTitledUseCase<
  ShelfAnemic,
  ShelfDomain
> {}
class UpdateShelfUseCase extends UpdateTitledUseCase<
  ShelfAnemic,
  ShelfDomain
> {}
class DeleteShelfUseCase extends DeleteTitledUseCase<
  ShelfAnemic,
  ShelfDomain
> {}
class RestoreShelfUseCase extends RestoreTitledUseCase<
  ShelfAnemic,
  ShelfDomain
> {}
class GetShelfUseCase extends GetTitledUseCase<ShelfAnemic> {}
class ListShelvesUseCase extends ListTitledUseCase<ShelfAnemic> {}

describe('titled use cases', () => {
  let create: CreateShelfUseCase;
  let update: UpdateShelfUseCase;
  let remove: DeleteShelfUseCase;
  let restore: RestoreShelfUseCase;
  let get: GetShelfUseCase;
  let list: ListShelvesUseCase;

  beforeEach(() => {
    const factory = new ShelfFactory(
      createUuidTestContext(new Date('2026-12-10T12:00:00Z')),
    );
    const repository = new InMemoryShelfRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    create = new CreateShelfUseCase('Shelf', factory, repository, persistence);
    update = new UpdateShelfUseCase('Shelf', factory, repository, persistence);
    remove = new DeleteShelfUseCase('Shelf', factory, repository, persistence);
    restore = new RestoreShelfUseCase(
      'Shelf',
      factory,
      repository,
      persistence,
    );
    get = new GetShelfUseCase('Shelf', repository);
    list = new ListShelvesUseCase(repository);
  });

  it('refuses a second entry with the same title in any case', async () => {
    expect((await create.execute({ title: 'Keller' })).isSuccess).toBe(true);

    expect((await create.execute({ title: 'KELLER' })).error.code).toBe(
      'CONFLICT',
    );
  });

  it('renames, but not onto the title of another entry', async () => {
    const cellar = (await create.execute({ title: 'Keller' })).value;
    await create.execute({ title: 'Garage' });

    expect(
      (await update.execute({ id: cellar.id, title: 'Vorratskeller' })).value
        .title,
    ).toBe('Vorratskeller');
    expect(
      (await update.execute({ id: cellar.id, title: 'garage' })).error.code,
    ).toBe('CONFLICT');
  });

  it('hides deleted entries and frees their title until restored', async () => {
    const attic = (await create.execute({ title: 'Dachboden' })).value;
    await remove.execute({ id: attic.id });

    expect((await list.execute({})).value).toEqual([]);
    expect((await get.execute({ id: attic.id })).error.code).toBe('NOT_FOUND');
    expect(
      (await get.execute({ id: attic.id, withDeleted: true })).value.title,
    ).toBe('Dachboden');

    await create.execute({ title: 'Dachboden' });
    expect((await restore.execute({ id: attic.id })).error.code).toBe(
      'CONFLICT',
    );
  });
});
