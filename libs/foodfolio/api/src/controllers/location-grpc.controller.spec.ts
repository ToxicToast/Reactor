import { status } from '@grpc/grpc-js';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';
import {
  CreateLocationUseCase,
  DeleteLocationUseCase,
  GetLocationUseCase,
  ListLocationsUseCase,
  ChangeLocationParentUseCase,
  RestoreLocationUseCase,
  SetLocationFreezerUseCase,
  UpdateLocationUseCase,
} from '@toxictoast/foodfolio-application';
import { InMemoryLocationRepository } from '@toxictoast/foodfolio-application/testing';
import { LocationFactory } from '@toxictoast/foodfolio-domain';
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
import { LocationGrpcController } from './location-grpc.controller.js';

const NOW = new Date('2026-12-14T12:00:00Z');
const NOW_ISO = '2026-12-14T12:00:00.000Z';

describe('LocationGrpcController', () => {
  let controller: LocationGrpcController;
  let actors: TestActorProvider;

  beforeEach(() => {
    actors = new TestActorProvider(
      testActor([
        FoodfolioPermission.LOCATION_READ,
        FoodfolioPermission.LOCATION_WRITE,
        FoodfolioPermission.LOCATION_DELETE,
      ]),
    );

    const factory = new LocationFactory(createUuidTestContext(NOW));
    const locations = new InMemoryLocationRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    controller = new LocationGrpcController(
      new CreateLocationUseCase(factory, locations, persistence),
      new UpdateLocationUseCase(factory, locations, persistence),
      new ChangeLocationParentUseCase(factory, locations, persistence),
      new SetLocationFreezerUseCase(factory, locations, persistence),
      new DeleteLocationUseCase(factory, locations, persistence),
      new RestoreLocationUseCase(factory, locations, persistence),
      new GetLocationUseCase(locations),
      new ListLocationsUseCase(locations),
      actors,
    );
  });

  it('creates a location and maps it to proto', async () => {
    const { location } = await controller.createLocation({
      title: 'Gefriertruhe',
      freezer: true,
    });

    expect(location).toEqual({
      id: expect.any(String),
      title: 'Gefriertruhe',
      parent_id: undefined,
      freezer: true,
      created_at: NOW_ISO,
      updated_at: undefined,
      deleted_at: undefined,
    });
  });

  it('passes the freezer down on create and on change of parent', async () => {
    const truhe = await controller.createLocation({
      title: 'Gefriertruhe',
      freezer: true,
    });
    const drawer = await controller.createLocation({
      title: 'Schublade 1',
      parent_id: truhe.location?.id,
      freezer: false,
    });
    const shelf = await controller.createLocation({
      title: 'Regal',
      freezer: false,
    });

    const moved = await controller.changeLocationParent({
      id: shelf.location?.id ?? '',
      parent_id: truhe.location?.id,
    });

    expect(drawer.location?.freezer).toBe(true);
    expect(moved.location?.freezer).toBe(true);
  });

  it('maps a thawed child of a freezer to FAILED_PRECONDITION', async () => {
    const truhe = await controller.createLocation({
      title: 'Gefriertruhe',
      freezer: true,
    });
    const drawer = await controller.createLocation({
      title: 'Schublade 1',
      parent_id: truhe.location?.id,
      freezer: false,
    });

    expect(
      await grpcCode(
        controller.setLocationFreezer({
          id: drawer.location?.id ?? '',
          freezer: false,
        }),
      ),
    ).toBe(status.FAILED_PRECONDITION);
  });

  it('requires the write permission to switch the freezer', async () => {
    const { location } = await controller.createLocation({
      title: 'Keller',
      freezer: false,
    });
    actors.actor = testActor([FoodfolioPermission.LOCATION_READ]);

    expect(
      await grpcCode(
        controller.setLocationFreezer({
          id: location?.id ?? '',
          freezer: true,
        }),
      ),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('requires the read permission to list', async () => {
    actors.actor = testActor([FoodfolioPermission.LOCATION_WRITE]);

    expect(
      await grpcCode(controller.listLocations({ with_deleted: false })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(
      await grpcCode(controller.listLocations({ with_deleted: false })),
    ).toBe(status.UNAUTHENTICATED);
  });
});
