import { status } from '@grpc/grpc-js';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';
import {
  CheckShoppingEntryUseCase,
  CreateShoppingEntryUseCase,
  DeleteShoppingEntryUseCase,
  GetShoppingListUseCase,
  RestoreShoppingEntryUseCase,
  UncheckShoppingEntryUseCase,
  UpdateShoppingEntryUseCase,
} from '@toxictoast/foodfolio-application';
import {
  InMemoryItemDetailRepository,
  InMemoryItemRepository,
  InMemoryShoppingEntryRepository,
} from '@toxictoast/foodfolio-application/testing';
import { ShoppingEntryFactory } from '@toxictoast/foodfolio-domain';
import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import {
  anonymousTestActor,
  grpcCode,
  testActor,
  TestActorProvider,
} from '@toxictoast/shared-grpc/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { ShoppingGrpcController } from './shopping-grpc.controller.js';

const NOW_ISO = '2026-12-21T12:00:00.000Z';

describe('ShoppingGrpcController', () => {
  let controller: ShoppingGrpcController;
  let actors: TestActorProvider;

  beforeEach(() => {
    actors = new TestActorProvider(
      testActor([
        FoodfolioPermission.SHOPPING_READ,
        FoodfolioPermission.SHOPPING_WRITE,
        FoodfolioPermission.SHOPPING_DELETE,
      ]),
    );

    const factory = new ShoppingEntryFactory(
      createUuidTestContext(new Date(NOW_ISO)),
    );
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    const entries = new InMemoryShoppingEntryRepository();
    const items = new InMemoryItemRepository();

    controller = new ShoppingGrpcController(
      new CreateShoppingEntryUseCase(factory, entries, items, persistence),
      new UpdateShoppingEntryUseCase(factory, entries, items, persistence),
      new CheckShoppingEntryUseCase(factory, entries, persistence),
      new UncheckShoppingEntryUseCase(factory, entries, persistence),
      new DeleteShoppingEntryUseCase(factory, entries, persistence),
      new RestoreShoppingEntryUseCase(factory, entries, persistence),
      new GetShoppingListUseCase(
        items,
        new InMemoryItemDetailRepository(),
        entries,
      ),
      actors,
    );
  });

  it('creates a free text entry and lists it', async () => {
    const { entry } = await controller.createShoppingEntry({
      title: 'Backpapier',
      quantity: 1,
    });
    const list = await controller.getShoppingList();

    expect(entry).toEqual({
      id: expect.any(String),
      title: 'Backpapier',
      item_id: undefined,
      quantity: 1,
      done_at: undefined,
      created_at: NOW_ISO,
      updated_at: undefined,
      deleted_at: undefined,
    });
    expect(list.entries).toHaveLength(1);
    expect(list.suggestions).toHaveLength(0);
  });

  it('takes a checked entry off the list', async () => {
    const { entry } = await controller.createShoppingEntry({
      title: 'Backpapier',
      quantity: 1,
    });

    const checked = await controller.checkShoppingEntry({
      id: entry?.id ?? '',
    });

    expect(checked.entry?.done_at).toBe(NOW_ISO);
    expect((await controller.getShoppingList()).entries).toHaveLength(0);
  });

  it('maps an entry with neither title nor item to INVALID_ARGUMENT', async () => {
    expect(
      await grpcCode(controller.createShoppingEntry({ quantity: 1 })),
    ).toBe(status.INVALID_ARGUMENT);
  });

  it('requires the read permission for the list', async () => {
    actors.actor = testActor([FoodfolioPermission.SHOPPING_WRITE]);

    expect(await grpcCode(controller.getShoppingList())).toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(await grpcCode(controller.getShoppingList())).toBe(
      status.UNAUTHENTICATED,
    );
  });
});
