import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import {
  CategoryFactory,
  ItemFactory,
  Units,
  type CategoryId,
  type CompanyId,
  type ItemAnemic,
} from '@toxictoast/foodfolio-domain';
import {
  InMemoryCategoryRepository,
  InMemoryCompanyRepository,
  InMemoryItemRepository,
  InMemoryPackagingRepository,
} from '../../testing/index.js';
import { CreateCategoryUseCase } from '../category/index.js';
import { AddItemVariantUseCase } from './add-item-variant.usecase.js';
import { CreateItemUseCase } from './create-item.usecase.js';
import { FindItemByEanUseCase } from './find-item-by-ean.usecase.js';
import { RemoveItemVariantUseCase } from './remove-item-variant.usecase.js';
import { RestoreItemVariantUseCase } from './restore-item-variant.usecase.js';

const EAN = '4006381333931';

describe('item use cases', () => {
  let createItem: CreateItemUseCase;
  let addVariant: AddItemVariantUseCase;
  let removeVariant: RemoveItemVariantUseCase;
  let restoreVariant: RestoreItemVariantUseCase;
  let findByEan: FindItemByEanUseCase;
  let categoryId: CategoryId;

  beforeEach(async () => {
    const ctx = createUuidTestContext(new Date('2026-12-14T12:00:00Z'));
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    const items = new InMemoryItemRepository();
    const categories = new InMemoryCategoryRepository();
    const factory = new ItemFactory(ctx);

    createItem = new CreateItemUseCase(factory, items, categories, persistence);
    addVariant = new AddItemVariantUseCase(
      factory,
      items,
      new InMemoryCompanyRepository(),
      new InMemoryPackagingRepository(),
      persistence,
    );
    removeVariant = new RemoveItemVariantUseCase(factory, items, persistence);
    restoreVariant = new RestoreItemVariantUseCase(factory, items, persistence);
    findByEan = new FindItemByEanUseCase(items);

    categoryId = (
      await new CreateCategoryUseCase(
        new CategoryFactory(ctx),
        categories,
        persistence,
      ).execute({ title: 'Getränke', parent_id: null })
    ).value.id;
  });

  const create = async (title: string): Promise<ItemAnemic> => {
    return (
      await createItem.execute({
        title,
        category_id: categoryId,
        min_sku: 1,
        max_sku: 4,
      })
    ).value;
  };

  const add = (item: ItemAnemic, title: string, eans: Array<string>) => {
    return addVariant.execute({
      item_id: item.id,
      company_id: null,
      packaging_id: null,
      title,
      amount: 1.5,
      unit: Units.LITER,
      eans,
    });
  };

  it('refuses a missing category', async () => {
    const result = await createItem.execute({
      title: 'Cola',
      category_id: 'missing' as CategoryId,
      min_sku: 0,
      max_sku: 0,
    });

    expect(result.error.code).toBe('NOT_FOUND');
  });

  it('refuses a missing brand on a variant', async () => {
    const cola = await create('Cola');

    const result = await addVariant.execute({
      item_id: cola.id,
      company_id: 'missing' as CompanyId,
      packaging_id: null,
      title: 'Zero',
      amount: 1.5,
      unit: Units.LITER,
      eans: [],
    });

    expect(result.error.message).toContain('Company');
  });

  it('finds the item by a scanned EAN', async () => {
    const cola = await create('Cola');
    await add(cola, 'Zero', [EAN]);

    const found = await findByEan.execute({ ean: ` ${EAN} ` });

    expect(found.value.id).toBe(cola.id);
  });

  it('refuses an EAN that already belongs to another item', async () => {
    const cola = await create('Cola');
    const fanta = await create('Fanta');
    await add(cola, 'Zero', [EAN]);

    const result = await add(fanta, 'Orange', [EAN]);

    expect(result.error.message).toBe(`EAN ${EAN} already belongs to "Cola"`);
  });

  it('keeps a removed variant removed when its EAN moved on', async () => {
    const cola = await create('Cola');
    const fanta = await create('Fanta');
    const withZero = (await add(cola, 'Zero', [EAN])).value;
    const zeroId = withZero.variants[0].id;
    await removeVariant.execute({ item_id: cola.id, variant_id: zeroId });
    await add(fanta, 'Orange', [EAN]);

    const result = await restoreVariant.execute({
      item_id: cola.id,
      variant_id: zeroId,
    });

    expect(result.error.code).toBe('CONFLICT');
  });
});
