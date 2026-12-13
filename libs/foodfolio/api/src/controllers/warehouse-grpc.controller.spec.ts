import { randomUUID } from 'node:crypto';
import { status } from '@grpc/grpc-js';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';
import {
  CreateWarehouseUseCase,
  DeleteWarehouseUseCase,
  GetWarehouseUseCase,
  ListWarehousesUseCase,
  RestoreWarehouseUseCase,
  UpdateWarehouseUseCase,
} from '@toxictoast/foodfolio-application';
import { InMemoryWarehouseRepository } from '@toxictoast/foodfolio-application/testing';
import { WarehouseFactory } from '@toxictoast/foodfolio-domain';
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
import { WarehouseGrpcController } from './warehouse-grpc.controller.js';

const NOW = new Date('2026-12-12T12:00:00Z');
const NOW_ISO = '2026-12-12T12:00:00.000Z';

describe('WarehouseGrpcController', () => {
  let controller: WarehouseGrpcController;
  let actors: TestActorProvider;

  beforeEach(() => {
    actors = new TestActorProvider(
      testActor([
        FoodfolioPermission.WAREHOUSE_READ,
        FoodfolioPermission.WAREHOUSE_WRITE,
        FoodfolioPermission.WAREHOUSE_DELETE,
      ]),
    );

    const factory = new WarehouseFactory(createUuidTestContext(NOW));
    const warehouses = new InMemoryWarehouseRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    controller = new WarehouseGrpcController(
      new CreateWarehouseUseCase(factory, warehouses, persistence),
      new UpdateWarehouseUseCase(factory, warehouses, persistence),
      new DeleteWarehouseUseCase(factory, warehouses, persistence),
      new RestoreWarehouseUseCase(factory, warehouses, persistence),
      new GetWarehouseUseCase(warehouses),
      new ListWarehousesUseCase(warehouses),
      actors,
    );
  });

  it('creates a shop and maps it to proto', async () => {
    const { warehouse } = await controller.createWarehouse({ title: 'Aldi' });

    expect(warehouse).toEqual({
      id: expect.any(String),
      title: 'Aldi',
      created_at: NOW_ISO,
      updated_at: undefined,
      deleted_at: undefined,
    });
  });

  it('updates, deletes and restores a shop', async () => {
    const { warehouse } = await controller.createWarehouse({ title: 'Aldi' });
    const id = warehouse?.id ?? '';

    const updated = await controller.updateWarehouse({ id, title: 'Rewe' });
    const deleted = await controller.deleteWarehouse({ id });
    const restored = await controller.restoreWarehouse({ id });

    expect(updated.warehouse?.title).toBe('Rewe');
    expect(deleted.warehouse?.deleted_at).toBe(NOW_ISO);
    expect(restored.warehouse?.deleted_at).toBeUndefined();
  });

  it('gets deleted shops only with with_deleted', async () => {
    const { warehouse } = await controller.createWarehouse({ title: 'Aldi' });
    const id = warehouse?.id ?? '';
    await controller.deleteWarehouse({ id });

    expect(
      await grpcCode(controller.getWarehouse({ id, with_deleted: false })),
    ).toBe(status.NOT_FOUND);
    expect(
      (await controller.getWarehouse({ id, with_deleted: true })).warehouse?.id,
    ).toBe(id);
  });

  it('lists shops with paging', async () => {
    await controller.createWarehouse({ title: 'Aldi' });
    await controller.createWarehouse({ title: 'Rewe' });

    const { warehouses } = await controller.listWarehouses({
      limit: 1,
      offset: 1,
      with_deleted: false,
    });

    expect(warehouses).toHaveLength(1);
  });

  it('maps a missing shop to NOT_FOUND', async () => {
    const call = controller.getWarehouse({
      id: randomUUID(),
      with_deleted: false,
    });

    expect(await grpcCode(call)).toBe(status.NOT_FOUND);
  });

  it('maps an invalid id to INVALID_ARGUMENT', async () => {
    const call = controller.getWarehouse({ id: 'abc', with_deleted: false });

    expect(await grpcCode(call)).toBe(status.INVALID_ARGUMENT);
  });

  it('maps a validation error to INVALID_ARGUMENT', async () => {
    expect(await grpcCode(controller.createWarehouse({ title: '   ' }))).toBe(
      status.INVALID_ARGUMENT,
    );
  });

  it('maps a duplicate title to FAILED_PRECONDITION', async () => {
    await controller.createWarehouse({ title: 'Aldi' });

    expect(await grpcCode(controller.createWarehouse({ title: 'aldi' }))).toBe(
      status.FAILED_PRECONDITION,
    );
  });

  it('requires the read permission to get and list', async () => {
    actors.actor = testActor([FoodfolioPermission.WAREHOUSE_WRITE]);

    expect(
      await grpcCode(controller.listWarehouses({ with_deleted: false })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('requires the write permission to create and update', async () => {
    actors.actor = testActor([FoodfolioPermission.WAREHOUSE_READ]);

    expect(await grpcCode(controller.createWarehouse({ title: 'Aldi' }))).toBe(
      status.PERMISSION_DENIED,
    );
  });

  it('requires the delete permission to delete and restore', async () => {
    const { warehouse } = await controller.createWarehouse({ title: 'Aldi' });
    actors.actor = testActor([FoodfolioPermission.WAREHOUSE_WRITE]);

    expect(
      await grpcCode(controller.deleteWarehouse({ id: warehouse?.id ?? '' })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('ignores with_deleted without the delete permission', async () => {
    const { warehouse } = await controller.createWarehouse({ title: 'Aldi' });
    await controller.createWarehouse({ title: 'Rewe' });
    await controller.deleteWarehouse({ id: warehouse?.id ?? '' });
    actors.actor = testActor([FoodfolioPermission.WAREHOUSE_READ]);

    const { warehouses } = await controller.listWarehouses({
      with_deleted: true,
    });

    expect(warehouses.map((item) => item.title)).toEqual(['Rewe']);
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(
      await grpcCode(controller.listWarehouses({ with_deleted: false })),
    ).toBe(status.UNAUTHENTICATED);
  });
});
