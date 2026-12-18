import {
  AggregateEditor,
  ensureExists,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  CategoryRepository,
  ItemAnemic,
  ItemDomain,
  ItemFactory,
  ItemRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';
import type { ChangeItemCategoryInput } from '../../data/index.js';

export class ChangeItemCategoryUseCase implements UseCase<
  ChangeItemCategoryInput,
  ItemAnemic
> {
  private readonly editor: AggregateEditor<ItemAnemic, ItemDomain>;

  constructor(
    factory: ItemFactory,
    items: ItemRepository,
    private readonly categories: CategoryRepository,
    persistence: DomainPersistence,
  ) {
    this.editor = new AggregateEditor<ItemAnemic, ItemDomain>(
      FOODFOLIO_NAMES.ITEM,
      factory,
      items,
      persistence,
    );
  }

  async execute(input: ChangeItemCategoryInput): Promise<Result<ItemAnemic>> {
    const category = await ensureExists(
      this.categories,
      FOODFOLIO_NAMES.CATEGORY,
      input.category_id,
    );
    if (category.isFailure) {
      return Result.fail(category.error);
    }
    return this.editor.change(input.id, (domain) => {
      return domain.changeCategory(input.category_id);
    });
  }
}
