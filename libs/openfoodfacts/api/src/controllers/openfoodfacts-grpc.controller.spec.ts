import { status } from '@grpc/grpc-js';
import { OpenFoodFactsPermission } from '@toxictoast/contracts-grpc';
import {
  GetOpenFoodFactsProductUseCase,
  RefreshOpenFoodFactsProductUseCase,
} from '@toxictoast/openfoodfacts-application';
import {
  FakeOpenFoodFactsSource,
  InMemoryOpenFoodFactsProductRepository,
  openFoodFactsProductDetails,
} from '@toxictoast/openfoodfacts-application/testing';
import { OpenFoodFactsProductFactory } from '@toxictoast/openfoodfacts-domain';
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
import { OpenFoodFactsGrpcController } from './openfoodfacts-grpc.controller.js';

const NOW = new Date('2026-12-26T12:00:00Z');
const NOW_ISO = '2026-12-26T12:00:00.000Z';
const COLA = '5449000131805';

describe('OpenFoodFactsGrpcController', () => {
  let controller: OpenFoodFactsGrpcController;
  let actors: TestActorProvider;
  let source: FakeOpenFoodFactsSource;

  beforeEach(() => {
    actors = new TestActorProvider(
      testActor([
        OpenFoodFactsPermission.PRODUCT_READ,
        OpenFoodFactsPermission.PRODUCT_WRITE,
      ]),
    );
    const factory = new OpenFoodFactsProductFactory(createUuidTestContext(NOW));
    const products = new InMemoryOpenFoodFactsProductRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    source = new FakeOpenFoodFactsSource();
    source.products.set(COLA, openFoodFactsProductDetails('Coca-Cola Zero'));

    controller = new OpenFoodFactsGrpcController(
      new GetOpenFoodFactsProductUseCase(
        factory,
        products,
        source,
        persistence,
      ),
      new RefreshOpenFoodFactsProductUseCase(
        factory,
        products,
        source,
        persistence,
      ),
      actors,
    );
  });

  it('returns the product with nutriments and the raw data as JSON', async () => {
    const { product } = await controller.getOpenFoodFactsProduct({
      ean: COLA,
    });

    expect(product).toEqual(
      expect.objectContaining({
        ean: COLA,
        name: 'Coca-Cola Zero',
        image_url: undefined,
        fetched_at: NOW_ISO,
        updated_at: undefined,
      }),
    );
    expect(product?.nutriments_100g).toEqual(
      expect.objectContaining({ energy_kcal: 0.3, fiber: undefined }),
    );
    expect(JSON.parse(product?.raw ?? '')).toEqual({
      product_name: 'Coca-Cola Zero',
    });
  });

  it('maps an unknown EAN to NOT_FOUND and an invalid one to INVALID_ARGUMENT', async () => {
    expect(
      await grpcCode(
        controller.getOpenFoodFactsProduct({ ean: '4006381333931' }),
      ),
    ).toBe(status.NOT_FOUND);
    expect(
      await grpcCode(
        controller.getOpenFoodFactsProduct({ ean: '4006381333932' }),
      ),
    ).toBe(status.INVALID_ARGUMENT);
  });

  it('requires the write permission to refresh', async () => {
    actors.actor = testActor([OpenFoodFactsPermission.PRODUCT_READ]);

    expect(
      await grpcCode(controller.refreshOpenFoodFactsProduct({ ean: COLA })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(
      await grpcCode(controller.getOpenFoodFactsProduct({ ean: COLA })),
    ).toBe(status.UNAUTHENTICATED);
  });
});
