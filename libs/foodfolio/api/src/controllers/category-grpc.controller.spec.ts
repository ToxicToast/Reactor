import { randomUUID } from 'node:crypto';
import { status } from '@grpc/grpc-js';
import { FoodfolioPermission } from '@toxictoast/contracts-grpc';
import {
  CreateCategoryUseCase,
  DeleteCategoryUseCase,
  GetCategoryUseCase,
  ListCategoriesUseCase,
  ChangeCategoryParentUseCase,
  RestoreCategoryUseCase,
  UpdateCategoryUseCase,
} from '@toxictoast/foodfolio-application';
import { InMemoryCategoryRepository } from '@toxictoast/foodfolio-application/testing';
import { CategoryFactory } from '@toxictoast/foodfolio-domain';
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
import { CategoryGrpcController } from './category-grpc.controller.js';

const NOW = new Date('2026-12-14T12:00:00Z');
const NOW_ISO = '2026-12-14T12:00:00.000Z';

describe('CategoryGrpcController', () => {
  let controller: CategoryGrpcController;
  let actors: TestActorProvider;

  beforeEach(() => {
    actors = new TestActorProvider(
      testActor([
        FoodfolioPermission.CATEGORY_READ,
        FoodfolioPermission.CATEGORY_WRITE,
        FoodfolioPermission.CATEGORY_DELETE,
      ]),
    );

    const factory = new CategoryFactory(createUuidTestContext(NOW));
    const categories = new InMemoryCategoryRepository();
    const persistence = new DomainPersistence(
      new InMemoryOutbox(),
      new ImmediateUnitOfWork(),
    );
    controller = new CategoryGrpcController(
      new CreateCategoryUseCase(factory, categories, persistence),
      new UpdateCategoryUseCase(factory, categories, persistence),
      new ChangeCategoryParentUseCase(factory, categories, persistence),
      new DeleteCategoryUseCase(factory, categories, persistence),
      new RestoreCategoryUseCase(factory, categories, persistence),
      new GetCategoryUseCase(categories),
      new ListCategoriesUseCase(categories),
      actors,
    );
  });

  it('creates a root and a child and maps them to proto', async () => {
    const root = await controller.createFoodfolioCategory({
      title: 'Getränke',
    });
    const child = await controller.createFoodfolioCategory({
      title: 'Softdrinks',
      parent_id: root.category?.id,
    });

    expect(root.category).toEqual({
      id: expect.any(String),
      title: 'Getränke',
      parent_id: undefined,
      created_at: NOW_ISO,
      updated_at: undefined,
      deleted_at: undefined,
    });
    expect(child.category?.parent_id).toBe(root.category?.id);
  });

  it('changes the parent and back to the root', async () => {
    const root = await controller.createFoodfolioCategory({
      title: 'Getränke',
    });
    const child = await controller.createFoodfolioCategory({
      title: 'Softdrinks',
    });
    const id = child.category?.id ?? '';

    const moved = await controller.changeFoodfolioCategoryParent({
      id,
      parent_id: root.category?.id,
    });
    const back = await controller.changeFoodfolioCategoryParent({ id });

    expect(moved.category?.parent_id).toBe(root.category?.id);
    expect(back.category?.parent_id).toBeUndefined();
  });

  it('maps a missing parent to NOT_FOUND', async () => {
    const call = controller.createFoodfolioCategory({
      title: 'Softdrinks',
      parent_id: randomUUID(),
    });

    expect(await grpcCode(call)).toBe(status.NOT_FOUND);
  });

  it('maps a duplicate sibling to FAILED_PRECONDITION', async () => {
    await controller.createFoodfolioCategory({ title: 'Getränke' });

    expect(
      await grpcCode(controller.createFoodfolioCategory({ title: 'getränke' })),
    ).toBe(status.FAILED_PRECONDITION);
  });

  it('refuses to delete a category with children', async () => {
    const root = await controller.createFoodfolioCategory({
      title: 'Getränke',
    });
    await controller.createFoodfolioCategory({
      title: 'Softdrinks',
      parent_id: root.category?.id,
    });

    expect(
      await grpcCode(
        controller.deleteFoodfolioCategory({ id: root.category?.id ?? '' }),
      ),
    ).toBe(status.FAILED_PRECONDITION);
  });

  it('requires the read permission to list', async () => {
    actors.actor = testActor([FoodfolioPermission.CATEGORY_WRITE]);

    expect(
      await grpcCode(
        controller.listFoodfolioCategories({ with_deleted: false }),
      ),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('requires the write permission to change the parent', async () => {
    const { category } = await controller.createFoodfolioCategory({
      title: 'Getränke',
    });
    actors.actor = testActor([FoodfolioPermission.CATEGORY_READ]);

    expect(
      await grpcCode(
        controller.changeFoodfolioCategoryParent({ id: category?.id ?? '' }),
      ),
    ).toBe(status.PERMISSION_DENIED);
  });

  it('rejects anonymous calls', async () => {
    actors.actor = anonymousTestActor();

    expect(
      await grpcCode(
        controller.listFoodfolioCategories({ with_deleted: false }),
      ),
    ).toBe(status.UNAUTHENTICATED);
  });
});
