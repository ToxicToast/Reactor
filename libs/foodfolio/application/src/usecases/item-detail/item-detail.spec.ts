import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import {
  CategoryFactory,
  ItemDetailFactory,
  ItemFactory,
  LocationFactory,
  Units,
  type ItemAnemic,
  type ItemVariantId,
  type LocationId,
} from '@toxictoast/foodfolio-domain';
import {
  InMemoryCategoryRepository,
  InMemoryCompanyRepository,
  InMemoryItemDetailRepository,
  InMemoryItemRepository,
  InMemoryLocationRepository,
  InMemoryPackagingRepository,
  InMemoryWarehouseRepository,
} from '../../testing/index.js';
import { CreateCategoryUseCase } from '../category/index.js';
import {
  AddItemVariantUseCase,
  CreateItemUseCase,
  RemoveItemVariantUseCase,
} from '../item/index.js';
import { CreateLocationUseCase } from '../location/index.js';
import { ConsumeItemDetailUseCase } from './consume-item-detail.usecase.js';
import { ListItemStockUseCase } from './list-item-stock.usecase.js';
import { PurchaseItemDetailsUseCase } from './purchase-item-details.usecase.js';
import { TransferItemDetailUseCase } from './transfer-item-detail.usecase.js';

const NOW = new Date('2026-12-19T12:00:00Z');

describe('item detail use cases', () => {
  let purchase: PurchaseItemDetailsUseCase;
  let consume: ConsumeItemDetailUseCase;
  let transfer: TransferItemDetailUseCase;
  let stock: ListItemStockUseCase;
  let removeVariant: RemoveItemVariantUseCase;
  let cola: ItemAnemic;
  let kellerId: LocationId;

  beforeEach(async () => {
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
    const detailFactory = new ItemDetailFactory(ctx);

    purchase = new PurchaseItemDetailsUseCase(
      detailFactory,
      details,
      items,
      locations,
      new InMemoryWarehouseRepository(),
      persistence,
    );
    consume = new ConsumeItemDetailUseCase(detailFactory, details, persistence);
    transfer = new TransferItemDetailUseCase(
      detailFactory,
      details,
      locations,
      persistence,
    );
    stock = new ListItemStockUseCase(details);
    removeVariant = new RemoveItemVariantUseCase(
      itemFactory,
      items,
      persistence,
    );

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
  });

  const buy = (quantity: number, variantId?: ItemVariantId) => {
    return purchase.execute({
      item_id: cola.id,
      variant_id: variantId ?? cola.variants[0].id,
      location_id: kellerId,
      warehouse_id: null,
      price: 1.29,
      art_no: null,
      returnable: true,
      purchased_at: NOW,
      expires_at: null,
      quantity,
    });
  };

  it('creates one entry per package', async () => {
    const result = await buy(6);

    expect(result.value).toHaveLength(6);
    expect(new Set(result.value.map((detail) => detail.id)).size).toBe(6);
  });

  it('refuses a quantity of 0', async () => {
    expect((await buy(0)).error.code).toBe('VALIDATION');
  });

  it('refuses a variant that does not belong to the item', async () => {
    const result = await buy(1, 'other' as ItemVariantId);

    expect(result.error.code).toBe('NOT_FOUND');
  });

  it('refuses a removed variant', async () => {
    await removeVariant.execute({
      item_id: cola.id,
      variant_id: cola.variants[0].id,
    });

    expect((await buy(1)).error.code).toBe('CONFLICT');
  });

  it('leaves consumed packages out of the stock', async () => {
    const bought = (await buy(3)).value;

    await consume.execute({ id: bought[0].id });

    expect((await stock.execute({ item_id: cola.id })).value).toHaveLength(2);
  });

  it('refuses to move a package to a missing location', async () => {
    const [bottle] = (await buy(1)).value;

    const result = await transfer.execute({
      id: bottle.id,
      location_id: 'missing' as LocationId,
    });

    expect(result.error.code).toBe('NOT_FOUND');
  });
});
