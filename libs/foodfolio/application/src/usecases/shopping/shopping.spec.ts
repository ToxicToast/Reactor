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
  ShoppingEntryFactory,
  Units,
  type ItemAnemic,
  type ItemId,
  type LocationId,
} from '@toxictoast/foodfolio-domain';
import {
  InMemoryCategoryRepository,
  InMemoryCompanyRepository,
  InMemoryItemDetailRepository,
  InMemoryItemRepository,
  InMemoryLocationRepository,
  InMemoryPackagingRepository,
  InMemoryShoppingEntryRepository,
  InMemoryWarehouseRepository,
} from '../../testing/index.js';
import { CreateCategoryUseCase } from '../category/index.js';
import { AddItemVariantUseCase, CreateItemUseCase } from '../item/index.js';
import { PurchaseItemDetailsUseCase } from '../item-detail/index.js';
import { CreateLocationUseCase } from '../location/index.js';
import { CompleteShoppingEntriesUseCase } from './complete-shopping-entries.usecase.js';
import { CreateShoppingEntryUseCase } from './create-shopping-entry.usecase.js';
import { GetShoppingListUseCase } from './get-shopping-list.usecase.js';

const NOW = new Date('2026-12-21T12:00:00Z');

describe('shopping use cases', () => {
  let createEntry: CreateShoppingEntryUseCase;
  let complete: CompleteShoppingEntriesUseCase;
  let list: GetShoppingListUseCase;
  let purchase: PurchaseItemDetailsUseCase;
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
    const entries = new InMemoryShoppingEntryRepository();
    const itemFactory = new ItemFactory(ctx);
    const entryFactory = new ShoppingEntryFactory(ctx);

    createEntry = new CreateShoppingEntryUseCase(
      entryFactory,
      entries,
      items,
      persistence,
    );
    complete = new CompleteShoppingEntriesUseCase(
      entryFactory,
      entries,
      persistence,
    );
    list = new GetShoppingListUseCase(items, details, entries);
    purchase = new PurchaseItemDetailsUseCase(
      new ItemDetailFactory(ctx),
      details,
      items,
      locations,
      new InMemoryWarehouseRepository(),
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

  const buy = (quantity: number) => {
    return purchase.execute({
      item_id: cola.id,
      variant_id: cola.variants[0].id,
      location_id: kellerId,
      warehouse_id: null,
      price: null,
      art_no: null,
      returnable: false,
      purchased_at: undefined,
      expires_at: null,
      quantity,
    });
  };

  it('suggests to fill an item below its minimum up to its maximum', async () => {
    await buy(1);

    const { suggestions } = (await list.execute()).value;

    expect(suggestions).toEqual([
      expect.objectContaining({
        item_id: cola.id,
        stock: 1,
        needed: 5,
      }),
    ]);
  });

  it('suggests nothing once the minimum is reached', async () => {
    await buy(2);

    expect((await list.execute()).value.suggestions).toHaveLength(0);
  });

  it('lists open manual entries next to the suggestions', async () => {
    await createEntry.execute({
      title: 'Backpapier',
      item_id: null,
      quantity: 1,
    });

    const { entries } = (await list.execute()).value;

    expect(entries.map((entry) => entry.title)).toEqual(['Backpapier']);
  });

  it('refuses an entry for a missing item', async () => {
    const result = await createEntry.execute({
      title: null,
      item_id: 'missing' as ItemId,
      quantity: 1,
    });

    expect(result.error.code).toBe('NOT_FOUND');
  });

  it('checks off every open entry of a bought item', async () => {
    await createEntry.execute({ title: null, item_id: cola.id, quantity: 2 });
    await createEntry.execute({ title: null, item_id: cola.id, quantity: 1 });
    await createEntry.execute({
      title: 'Backpapier',
      item_id: null,
      quantity: 1,
    });

    const completed = await complete.execute({ item_id: cola.id });

    expect(completed.value).toHaveLength(2);
    expect((await list.execute()).value.entries).toHaveLength(1);
  });
});
