import { DomainPersistence } from '@toxictoast/shared-application';
import {
  ImmediateUnitOfWork,
  InMemoryOutbox,
} from '@toxictoast/shared-application/testing';
import { createUuidTestContext } from '@toxictoast/shared-kernel/testing';
import { CategoryFactory, type CategoryId } from '@toxictoast/foodfolio-domain';
import { InMemoryCategoryRepository } from '../../testing/index.js';
import { CreateCategoryUseCase } from './create-category.usecase.js';
import { ChangeCategoryParentUseCase } from './change-category-parent.usecase.js';

describe('category use cases', () => {
  const repository = new InMemoryCategoryRepository();
  const factory = new CategoryFactory(
    createUuidTestContext(new Date('2026-12-13T12:00:00Z')),
  );
  const persistence = new DomainPersistence(
    new InMemoryOutbox(),
    new ImmediateUnitOfWork(),
  );
  const create = new CreateCategoryUseCase(factory, repository, persistence);
  const move = new ChangeCategoryParentUseCase(
    factory,
    repository,
    persistence,
  );

  it('names the category in conflicts and for a missing parent', async () => {
    const drinks = (
      await create.execute({ title: 'Getränke', parent_id: null })
    ).value;
    await create.execute({ title: 'Softdrinks', parent_id: drinks.id });

    expect(
      (await create.execute({ title: 'softdrinks', parent_id: drinks.id }))
        .error.message,
    ).toBe('Category "Softdrinks" already exists here');
    expect(
      (
        await move.execute({
          id: drinks.id,
          parent_id: 'missing' as CategoryId,
        })
      ).error.message,
    ).toContain('Category');
  });
});
