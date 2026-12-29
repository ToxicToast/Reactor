import { status } from '@grpc/grpc-js';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';
import {
  AddItemVariantUseCase,
  ConsumeItemDetailUseCase,
  CreateCategoryUseCase,
  CreateItemUseCase,
  CreateLocationUseCase,
  DeleteItemDetailUseCase,
  DiscardItemDetailUseCase,
  GetItemDetailUseCase,
  GetStockOverviewUseCase,
  ListItemStockUseCase,
  OpenItemDetailUseCase,
  PurchaseItemDetailsUseCase,
  RestoreItemDetailUseCase,
  TransferItemDetailUseCase,
  WarnExpiringItemDetailsUseCase,
} from '@toxictoast/foodfolio-application';
import {
  InMemoryCategoryRepository,
  InMemoryCompanyRepository,
  InMemoryItemDetailRepository,
  InMemoryItemRepository,
  InMemoryLocationRepository,
  InMemoryPackagingRepository,
  InMemoryWarehouseRepository,
} from '@toxictoast/foodfolio-application/testing';
import {
  CategoryFactory,
  ItemDetailFactory,
  ItemFactory,
  LocationFactory,
  Units,
  type ItemAnemic,
} from '@toxictoast/foodfolio-domain';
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
import { ItemDetailGrpcController } from './item-detail-grpc.controller.js';

const NOW = new Date('2026-12-19T12:00:00Z');
const NOW_ISO = '2026-12-19T12:00:00.000Z';
const IN_TWO_DAYS_ISO = '2026-12-21T12:00:00.000Z';

describe('ItemDetailGrpcController', () => {
  let controller: ItemDetailGrpcController;
  let actors: TestActorProvider;
  let cola: ItemAnemic;
  let kellerId: string;

  beforeEach(async () => {
    actors = new TestActorProvider(
      testActor([
        FoodfolioPermission.STOCK_READ,
        FoodfolioPermission.STOCK_WRITE,
        FoodfolioPermission.STOCK_DELETE,
      ]),
    );

    const ctx = createUuidTestContext(NOW);
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    const items = new InMemoryItemRepository();
    const categories = new InMemoryCategoryRepository();
    const locations = new InMemoryLocationRepository();
    const details = new InMemoryItemDetailRepository();
    const itemFactory = new ItemFactory(ctx);
    const factory = new ItemDetailFactory(ctx);

    const category = (
      await new CreateCategoryUseCase(
        new CategoryFactory(ctx),
        categories,
        persistence,
      ).execute({ title: 'Getränke', parent_id: null })
    ).value;
    kellerId = (
      await new CreateLocationUseCase(
        new LocationFactory(ctx),
        locations,
        persistence,
      ).execute({ title: 'Keller', parent_id: null, freezer: false })
    ).value.id;
    const created = (
      await new CreateItemUseCase(
        itemFactory,
        items,
        categories,
        persistence,
      ).execute({
        title: 'Cola',
        category_id: category.id,
        min_sku: 2,
        max_sku: 6,
      })
    ).value;
    cola = (
      await new AddItemVariantUseCase(
        itemFactory,
        items,
        new InMemoryCompanyRepository(),
        new InMemoryPackagingRepository(),
        persistence,
      ).execute({
        item_id: created.id,
        company_id: null,
        packaging_id: null,
        title: 'Zero 1,5 l',
        amount: 1.5,
        unit: Units.LITER,
        eans: [],
      })
    ).value;

    controller = new ItemDetailGrpcController(
      new PurchaseItemDetailsUseCase(
        factory,
        details,
        items,
        locations,
        new InMemoryWarehouseRepository(),
        persistence,
      ),
      new OpenItemDetailUseCase(factory, details, persistence),
      new ConsumeItemDetailUseCase(factory, details, persistence),
      new DiscardItemDetailUseCase(factory, details, persistence),
      new TransferItemDetailUseCase(factory, details, locations, persistence),
      new DeleteItemDetailUseCase(factory, details, persistence),
      new RestoreItemDetailUseCase(factory, details, persistence),
      new GetItemDetailUseCase(details),
      new ListItemStockUseCase(details),
      new WarnExpiringItemDetailsUseCase(
        factory,
        details,
        persistence,
        ctx.date,
        3,
      ),
      new GetStockOverviewUseCase(items, details),
      actors,
    );
  });

  const buy = (quantity: number, expiresAt?: string) => {
    return controller.purchaseItemDetails({
      item_id: cola.id,
      variant_id: cola.variants[0].id,
      location_id: kellerId,
      price: 1.29,
      returnable: true,
      expires_at: expiresAt,
      quantity,
    });
  };

  it('purchases one entry per package with the titles at purchase', async () => {
    const { item_details } = await buy(2);

    expect(item_details).toHaveLength(2);
    expect(item_details[0]).toEqual(
      expect.objectContaining({
        item_title: 'Cola',
        variant_title: 'Zero 1,5 l',
        location_title: 'Keller',
        price: 1.29,
        purchased_at: NOW_ISO,
        status: 'in_stock',
      }),
    );
  });

  it('consumes a package and leaves it out of the stock', async () => {
    const { item_details } = await buy(2);

    const consumed = await controller.consumeItemDetail({
      id: item_details[0].id,
    });
    const stock = await controller.listItemStock({ item_id: cola.id });

    expect(consumed.item_detail?.status).toBe('consumed');
    expect(stock.item_details).toHaveLength(1);
  });

  it('warns about expiring packages once', async () => {
    await buy(1, IN_TWO_DAYS_ISO);

    const first = await controller.warnExpiringItemDetails();
    const second = await controller.warnExpiringItemDetails();

    expect(first).toEqual({ expiring: 1, expired: 0 });
    expect(second).toEqual({ expiring: 0, expired: 0 });
  });

  it('maps a quantity of 0 to INVALID_ARGUMENT', async () => {
    expect(await grpcCode(buy(0))).toBe(status.INVALID_ARGUMENT);
  });

  it('requires the write permission for the expiry run', async () => {
    actors.actor = testActor([FoodfolioPermission.STOCK_READ]);

    expect(await grpcCode(controller.warnExpiringItemDetails())).toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(await grpcCode(controller.listItemStock({ item_id: cola.id }))).toBe(
      status.UNAUTHENTICATED,
    );
  });

  it('lists every item with its stock', async () => {
    await buy(2);

    const { items } = await controller.getStockOverview();

    expect(items).toEqual([
      expect.objectContaining({ title: 'Cola', stock: 2, min_sku: 2 }),
    ]);
  });
});
