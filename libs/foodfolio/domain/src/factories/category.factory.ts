import {
  Result,
  titleOf,
  type DomainContext,
  type Factory,
  type TitledTreeData,
} from '@toxictoast/shared-kernel';
import type { CategoryAnemic } from '../anemics/index.js';
import { CategoryDomain } from '../domains/index.js';
import type { CategoryId } from '../types/index.js';

export class CategoryFactory implements Factory<
  CategoryAnemic,
  CategoryDomain,
  TitledTreeData<CategoryId>
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: CategoryAnemic): CategoryDomain {
    return new CategoryDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: CategoryDomain): CategoryAnemic {
    return domain.toAnemic();
  }

  createDomain(data: TitledTreeData<CategoryId>): Result<CategoryDomain> {
    const title = titleOf(data.title);
    if (title.isFailure) {
      return Result.fail(title.error);
    }

    const domain = new CategoryDomain(
      {
        id: this.ctx.id.generate<'Category'>(),
        title: title.value,
        parent_id: data.parent_id,
        created_at: this.ctx.date.now(),
        updated_at: null,
        deleted_at: null,
      },
      this.ctx,
    );
    domain.create();
    return Result.ok(domain);
  }
}
