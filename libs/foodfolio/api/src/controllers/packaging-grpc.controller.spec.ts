import { randomUUID } from 'node:crypto';
import { status } from '@grpc/grpc-js';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';
import {
  CreatePackagingUseCase,
  DeletePackagingUseCase,
  GetPackagingUseCase,
  ListPackagingsUseCase,
  RestorePackagingUseCase,
  UpdatePackagingUseCase,
} from '@toxictoast/foodfolio-application';
import { InMemoryPackagingRepository } from '@toxictoast/foodfolio-application/testing';
import { PackagingFactory } from '@toxictoast/foodfolio-domain';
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
import { PackagingGrpcController } from './packaging-grpc.controller.js';

const NOW = new Date('2026-12-12T12:00:00Z');
const NOW_ISO = '2026-12-12T12:00:00.000Z';

describe('PackagingGrpcController', () => {
  let controller: PackagingGrpcController;
  let actors: TestActorProvider;

  beforeEach(() => {
    actors = new TestActorProvider(
      testActor([
        FoodfolioPermission.PACKAGING_READ,
        FoodfolioPermission.PACKAGING_WRITE,
        FoodfolioPermission.PACKAGING_DELETE,
      ]),
    );

    const factory = new PackagingFactory(createUuidTestContext(NOW));
    const packagings = new InMemoryPackagingRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    controller = new PackagingGrpcController(
      new CreatePackagingUseCase(factory, packagings, persistence),
      new UpdatePackagingUseCase(factory, packagings, persistence),
      new DeletePackagingUseCase(factory, packagings, persistence),
      new RestorePackagingUseCase(factory, packagings, persistence),
      new GetPackagingUseCase(packagings),
      new ListPackagingsUseCase(packagings),
      actors,
    );
  });

  it('creates a packaging and maps it to proto', async () => {
    const { packaging } = await controller.createPackaging({
      title: 'Flasche',
    });

    expect(packaging).toEqual({
      id: expect.any(String),
      title: 'Flasche',
      created_at: NOW_ISO,
      updated_at: undefined,
      deleted_at: undefined,
    });
  });

  it('updates, deletes and restores a packaging', async () => {
    const { packaging } = await controller.createPackaging({
      title: 'Flasche',
    });
    const id = packaging?.id ?? '';

    const updated = await controller.updatePackaging({ id, title: 'Dose' });
    const deleted = await controller.deletePackaging({ id });
    const restored = await controller.restorePackaging({ id });

    expect(updated.packaging?.title).toBe('Dose');
    expect(deleted.packaging?.deleted_at).toBe(NOW_ISO);
    expect(restored.packaging?.deleted_at).toBeUndefined();
  });

  it('gets deleted packagings only with with_deleted', async () => {
    const { packaging } = await controller.createPackaging({
      title: 'Flasche',
    });
    const id = packaging?.id ?? '';
    await controller.deletePackaging({ id });

    expect(
      await grpcCode(controller.getPackaging({ id, with_deleted: false })),
    ).toBe(status.NOT_FOUND);
    expect(
      (await controller.getPackaging({ id, with_deleted: true })).packaging?.id,
    ).toBe(id);
  });

  it('lists packagings with paging', async () => {
    await controller.createPackaging({ title: 'Flasche' });
    await controller.createPackaging({ title: 'Dose' });

    const { packagings } = await controller.listPackagings({
      limit: 1,
      offset: 1,
      with_deleted: false,
    });

    expect(packagings).toHaveLength(1);
  });

  it('maps a missing packaging to NOT_FOUND', async () => {
    const call = controller.getPackaging({
      id: randomUUID(),
      with_deleted: false,
    });

    expect(await grpcCode(call)).toBe(status.NOT_FOUND);
  });

  it('maps an invalid id to INVALID_ARGUMENT', async () => {
    const call = controller.getPackaging({ id: 'abc', with_deleted: false });

    expect(await grpcCode(call)).toBe(status.INVALID_ARGUMENT);
  });

  it('maps a validation error to INVALID_ARGUMENT', async () => {
    expect(await grpcCode(controller.createPackaging({ title: '   ' }))).toBe(
      status.INVALID_ARGUMENT,
    );
  });

  it('maps a duplicate title to FAILED_PRECONDITION', async () => {
    await controller.createPackaging({ title: 'Flasche' });

    expect(
      await grpcCode(controller.createPackaging({ title: 'flasche' })),
    ).toBe(status.FAILED_PRECONDITION);
  });

  it('requires the read permission to get and list', async () => {
    actors.actor = testActor([FoodfolioPermission.PACKAGING_WRITE]);

    expect(
      await grpcCode(controller.listPackagings({ with_deleted: false })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('requires the write permission to create and update', async () => {
    actors.actor = testActor([FoodfolioPermission.PACKAGING_READ]);

    expect(
      await grpcCode(controller.createPackaging({ title: 'Flasche' })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('requires the delete permission to delete and restore', async () => {
    const { packaging } = await controller.createPackaging({
      title: 'Flasche',
    });
    actors.actor = testActor([FoodfolioPermission.PACKAGING_WRITE]);

    expect(
      await grpcCode(controller.deletePackaging({ id: packaging?.id ?? '' })),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('ignores with_deleted without the delete permission', async () => {
    const { packaging } = await controller.createPackaging({
      title: 'Flasche',
    });
    await controller.createPackaging({ title: 'Dose' });
    await controller.deletePackaging({ id: packaging?.id ?? '' });
    actors.actor = testActor([FoodfolioPermission.PACKAGING_READ]);

    const { packagings } = await controller.listPackagings({
      with_deleted: true,
    });

    expect(packagings.map((item) => item.title)).toEqual(['Dose']);
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(
      await grpcCode(controller.listPackagings({ with_deleted: false })),
    ).toBe(status.UNAUTHENTICATED);
  });
});
