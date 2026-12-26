import {
  defineDomainEvents,
  Result,
  TITLED,
  TitledTreeDomain,
  type DomainContext,
  type Factory,
  type Id,
  type TitledTreeAnemic,
  type TitledTreeData,
  type TitledTreeEventPayload,
} from '@toxictoast/shared-kernel';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { DomainPersistence } from '../services/index.js';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
  InMemoryTitledTreeRepository,
} from '../testing/index.js';
import { CreateTitledTreeUseCase } from './create-titled-tree.usecase.js';
import { DeleteTitledTreeUseCase } from './delete-titled-tree.usecase.js';
import { ChangeTitledTreeParentUseCase } from './change-titled-tree-parent.usecase.js';
import { RestoreTitledTreeUseCase } from './restore-titled-tree.usecase.js';
import { UpdateTitledTreeUseCase } from './update-titled-tree.usecase.js';

type ShelfId = Id<'Shelf'>;
type ShelfAnemic = TitledTreeAnemic<ShelfId>;

const ShelfEvents = defineDomainEvents('test.shelf', 1, TITLED.EVENT_NAMES);

class ShelfDomain extends TitledTreeDomain<ShelfAnemic> {
  protected readonly events = ShelfEvents;
  protected readonly messages = {
    DELETED: 'Shelf is deleted',
    OWN_PARENT: 'Shelf cannot be its own parent',
  };

  protected override toEventPayload(): TitledTreeEventPayload<ShelfId> {
    return this.titledTreePayload();
  }
}

class ShelfFactory implements Factory<
  ShelfAnemic,
  ShelfDomain,
  TitledTreeData<ShelfId>
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: ShelfAnemic): ShelfDomain {
    return new ShelfDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: ShelfDomain): ShelfAnemic {
    return domain.toAnemic();
  }

  createDomain(data: TitledTreeData<ShelfId>): Result<ShelfDomain> {
    const domain = new ShelfDomain(
      {
        id: this.ctx.id.generate<'Shelf'>(),
        title: data.title.trim(),
        parent_id: data.parent_id,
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

class ShelfRepository extends InMemoryTitledTreeRepository<ShelfAnemic> {}

class CreateShelf extends CreateTitledTreeUseCase<ShelfAnemic, ShelfDomain> {}
class UpdateShelf extends UpdateTitledTreeUseCase<ShelfAnemic, ShelfDomain> {}
class ChangeShelfParent extends ChangeTitledTreeParentUseCase<
  ShelfAnemic,
  ShelfDomain
> {}
class DeleteShelf extends DeleteTitledTreeUseCase<ShelfAnemic, ShelfDomain> {}
class RestoreShelf extends RestoreTitledTreeUseCase<ShelfAnemic, ShelfDomain> {}

describe('titled tree use cases', () => {
  let repository: ShelfRepository;
  let create: CreateShelf;
  let update: UpdateShelf;
  let move: ChangeShelfParent;
  let remove: DeleteShelf;
  let restore: RestoreShelf;

  beforeEach(() => {
    repository = new ShelfRepository();
    const factory = new ShelfFactory(
      createUuidTestContext(new Date('2026-12-13T12:00:00Z')),
    );
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    create = new CreateShelf('Shelf', factory, repository, persistence);
    update = new UpdateShelf('Shelf', factory, repository, persistence);
    move = new ChangeShelfParent('Shelf', factory, repository, persistence);
    remove = new DeleteShelf('Shelf', factory, repository, persistence);
    restore = new RestoreShelf('Shelf', factory, repository, persistence);
  });

  const createShelf = async (
    title: string,
    parentId: ShelfId | null = null,
  ): Promise<ShelfAnemic> => {
    return (await create.execute({ title, parent_id: parentId })).value;
  };

  it('allows the same title below different parents', async () => {
    const left = await createShelf('Links');
    const right = await createShelf('Rechts');

    await createShelf('Fach 1', left.id);
    const second = await create.execute({
      title: 'fach 1',
      parent_id: right.id,
    });

    expect(second.isSuccess).toBe(true);
  });

  it('refuses the same title below the same parent', async () => {
    const parent = await createShelf('Links');
    await createShelf('Fach 1', parent.id);

    const result = await create.execute({
      title: 'fach 1',
      parent_id: parent.id,
    });

    expect(result.error.message).toBe('Shelf "Fach 1" already exists here');
  });

  it('refuses a missing parent', async () => {
    const result = await create.execute({
      title: 'Fach 1',
      parent_id: 'missing' as ShelfId,
    });

    expect(result.error.code).toBe('NOT_FOUND');
  });

  it('refuses to rename onto a sibling', async () => {
    await createShelf('Fach 1');
    const second = await createShelf('Fach 2');

    const result = await update.execute({ id: second.id, title: 'Fach 1' });

    expect(result.error.code).toBe('CONFLICT');
  });

  it('moves below another parent but never below itself', async () => {
    const root = await createShelf('Oben');
    const child = await createShelf('Mitte', root.id);
    const other = await createShelf('Daneben');

    const moved = await move.execute({ id: child.id, parent_id: other.id });
    const loop = await move.execute({ id: other.id, parent_id: child.id });

    expect(moved.value.parent_id).toBe(other.id);
    expect(loop.error.code).toBe('CONFLICT');
  });

  it('deletes only without children and restores only below a living parent', async () => {
    const root = await createShelf('Oben');
    const child = await createShelf('Unten', root.id);

    expect((await remove.execute({ id: root.id })).error.code).toBe('CONFLICT');

    await remove.execute({ id: child.id });
    await remove.execute({ id: root.id });

    expect((await restore.execute({ id: child.id })).error.code).toBe(
      'CONFLICT',
    );
    expect((await restore.execute({ id: root.id })).isSuccess).toBe(true);
    expect((await restore.execute({ id: child.id })).isSuccess).toBe(true);
  });
});
