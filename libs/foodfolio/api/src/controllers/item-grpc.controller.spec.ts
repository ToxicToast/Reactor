import { status } from '@grpc/grpc-js';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';
import {
  AddItemVariantUseCase,
  ChangeItemCategoryUseCase,
  CreateCategoryUseCase,
  CreateItemUseCase,
  DeleteItemUseCase,
  FindItemByEanUseCase,
  GetItemUseCase,
  ListItemsUseCase,
  RemoveItemVariantUseCase,
  RestoreItemUseCase,
  RestoreItemVariantUseCase,
  SetItemStockLimitsUseCase,
  UpdateItemUseCase,
  UpdateItemVariantUseCase,
} from '@toxictoast/foodfolio-application';
import {
  InMemoryCategoryRepository,
  InMemoryCompanyRepository,
  InMemoryItemRepository,
  InMemoryPackagingRepository,
} from '@toxictoast/foodfolio-application/testing';
import { CategoryFactory, ItemFactory } from '@toxictoast/foodfolio-domain';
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
import { ItemGrpcController } from './item-grpc.controller.js';

const NOW = new Date('2026-12-18T12:00:00Z');
const EAN = '4006381333931';

describe('ItemGrpcController', () => {
  let controller: ItemGrpcController;
  let actors: TestActorProvider;
  let categoryId: string;

  beforeEach(async () => {
    actors = new TestActorProvider(
      testActor([
        FoodfolioPermission.ITEM_READ,
        FoodfolioPermission.ITEM_WRITE,
        FoodfolioPermission.ITEM_DELETE,
      ]),
    );

    const ctx = createUuidTestContext(NOW);
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    const factory = new ItemFactory(ctx);
    const items = new InMemoryItemRepository();
    const categories = new InMemoryCategoryRepository();
    const companies = new InMemoryCompanyRepository();
    const packagings = new InMemoryPackagingRepository();

    categoryId = (
      await new CreateCategoryUseCase(
        new CategoryFactory(ctx),
        categories,
        persistence,
      ).execute({ title: 'Getränke', parent_id: null })
    ).value.id;

    controller = new ItemGrpcController(
      new CreateItemUseCase(factory, items, categories, persistence),
      new UpdateItemUseCase(factory, items, persistence),
      new ChangeItemCategoryUseCase(factory, items, categories, persistence),
      new SetItemStockLimitsUseCase(factory, items, persistence),
      new DeleteItemUseCase(factory, items, persistence),
      new RestoreItemUseCase(factory, items, persistence),
      new GetItemUseCase(items),
      new ListItemsUseCase(items),
      new AddItemVariantUseCase(
        factory,
        items,
        companies,
        packagings,
        persistence,
      ),
      new UpdateItemVariantUseCase(
        factory,
        items,
        companies,
        packagings,
        persistence,
      ),
      new RemoveItemVariantUseCase(factory, items, persistence),
      new RestoreItemVariantUseCase(factory, items, persistence),
      new FindItemByEanUseCase(items),
      actors,
    );
  });

  const createCola = async (): Promise<string> => {
    const { item } = await controller.createItem({
      title: 'Cola',
      category_id: categoryId,
      min_sku: 2,
      max_sku: 6,
    });
    return item?.id ?? '';
  };

  it('adds a variant and finds the item by its EAN', async () => {
    const id = await createCola();

    const added = await controller.addItemVariant({
      item_id: id,
      title: 'Zero 1,5 l',
      amount: 1.5,
      unit: 'l',
      eans: [EAN],
    });
    const found = await controller.findItemByEan({ ean: EAN });

    expect(added.item?.variants).toEqual([
      expect.objectContaining({
        title: 'Zero 1,5 l',
        amount: 1.5,
        unit: 'l',
        eans: [EAN],
        company_id: undefined,
      }),
    ]);
    expect(found.item?.id).toBe(id);
  });

  it('maps an unknown unit to INVALID_ARGUMENT', async () => {
    const id = await createCola();

    const call = controller.addItemVariant({
      item_id: id,
      title: 'Zero',
      amount: 1.5,
      unit: 'liter',
      eans: [],
    });

    expect(await grpcCode(call)).toBe(status.INVALID_ARGUMENT);
  });

  it('maps an unknown EAN to NOT_FOUND', async () => {
    expect(await grpcCode(controller.findItemByEan({ ean: EAN }))).toBe(
      status.NOT_FOUND,
    );
  });

  it('requires the delete permission to remove a variant', async () => {
    const id = await createCola();
    const { item } = await controller.addItemVariant({
      item_id: id,
      title: 'Zero',
      amount: 1.5,
      unit: 'l',
      eans: [],
    });
    actors.actor = testActor([FoodfolioPermission.ITEM_WRITE]);

    const call = controller.removeItemVariant({
      item_id: id,
      variant_id: item?.variants[0].id ?? '',
    });

    expect(await grpcCode(call)).toBe(status.PERMISSION_DENIED);
  });

  it('requires the read permission to scan', async () => {
    actors.actor = testActor([FoodfolioPermission.ITEM_WRITE]);

    expect(await grpcCode(controller.findItemByEan({ ean: EAN }))).toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(await grpcCode(controller.listItems({ with_deleted: false }))).toBe(
      status.UNAUTHENTICATED,
    );
  });
});
