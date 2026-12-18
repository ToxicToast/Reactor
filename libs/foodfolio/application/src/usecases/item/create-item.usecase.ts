import {
  CreateTitledUseCase,
  ensureExists,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  CategoryRepository,
  ItemAnemic,
  ItemData,
  ItemDomain,
  ItemFactory,
  ItemRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class CreateItemUseCase extends CreateTitledUseCase<
  ItemAnemic,
  ItemDomain,
  ItemData
> {
  constructor(
    factory: ItemFactory,
    items: ItemRepository,
    private readonly categories: CategoryRepository,
    persistence: DomainPersistence,
  ) {
    super(FOODFOLIO_NAMES.ITEM, factory, items, persistence);
  }

  override async execute(data: ItemData): Promise<Result<ItemAnemic>> {
    const category = await ensureExists(
      this.categories,
      FOODFOLIO_NAMES.CATEGORY,
      data.category_id,
    );
    if (category.isFailure) {
      return Result.fail(category.error);
    }
    return super.execute(data);
  }
}
