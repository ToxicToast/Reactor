import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { OpenFoodFactsProductFactory } from '@toxictoast/openfoodfacts-domain';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import {
  FakeOpenFoodFactsSource,
  InMemoryOpenFoodFactsProductRepository,
  openFoodFactsProductDetails,
} from '../testing/index.js';
import { GetOpenFoodFactsProductUseCase } from './get-openfoodfacts-product.usecase.js';
import { RefreshOpenFoodFactsProductUseCase } from './refresh-openfoodfacts-product.usecase.js';

const NOW = new Date('2026-12-21T12:00:00Z');
const COLA = '5449000131805';

describe('Open Food Facts product use cases', () => {
  let products: InMemoryOpenFoodFactsProductRepository;
  let source: FakeOpenFoodFactsSource;
  let get: GetOpenFoodFactsProductUseCase;
  let refresh: RefreshOpenFoodFactsProductUseCase;

  beforeEach(() => {
    const factory = new OpenFoodFactsProductFactory(createUuidTestContext(NOW));
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    products = new InMemoryOpenFoodFactsProductRepository();
    source = new FakeOpenFoodFactsSource();
    source.products.set(COLA, openFoodFactsProductDetails('Coca-Cola Zero'));
    get = new GetOpenFoodFactsProductUseCase(
      factory,
      products,
      source,
      persistence,
    );
    refresh = new RefreshOpenFoodFactsProductUseCase(
      factory,
      products,
      source,
      persistence,
    );
  });

  it('fetches a product once and answers from the cache afterwards', async () => {
    const first = await get.execute({ ean: ` ${COLA} ` });
    const second = await get.execute({ ean: COLA });

    expect(first.value.name).toBe('Coca-Cola Zero');
    expect(second.value.id).toBe(first.value.id);
    expect(source.requested).toEqual([COLA]);
    expect(products.items.size).toBe(1);
  });

  it('refuses an invalid EAN without asking Open Food Facts', async () => {
    const result = await get.execute({ ean: '5449000131806' });

    expect(result.error.code).toBe('VALIDATION');
    expect(source.requested).toEqual([]);
  });

  it('reports an EAN Open Food Facts does not know and stores nothing', async () => {
    const result = await get.execute({ ean: '4006381333931' });

    expect(result.error.code).toBe('NOT_FOUND');
    expect(products.items.size).toBe(0);
  });

  it('refreshes a cached product in place', async () => {
    const cached = (await get.execute({ ean: COLA })).value;
    source.products.set(
      COLA,
      openFoodFactsProductDetails('Coca-Cola Zero Zucker'),
    );

    const refreshed = await refresh.execute({ ean: COLA });

    expect(refreshed.value).toEqual(
      expect.objectContaining({
        id: cached.id,
        name: 'Coca-Cola Zero Zucker',
        updated_at: NOW,
      }),
    );
    expect(source.requested).toEqual([COLA, COLA]);
  });
});
