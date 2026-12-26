import {
  Result,
  titleOf,
  type DomainContext,
  type Factory,
} from '@toxictoast/shared-kernel';
import type { ItemAnemic } from '../anemics/index.js';
import type { ItemData } from '../data/index.js';
import { ItemDomain } from '../domains/index.js';
import { stockLimitsOf } from '../functions/index.js';

/** ein Item startet ohne Varianten; die kommen einzeln dazu */
export class ItemFactory implements Factory<ItemAnemic, ItemDomain, ItemData> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: ItemAnemic): ItemDomain {
    return new ItemDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: ItemDomain): ItemAnemic {
    return domain.toAnemic();
  }

  createDomain(data: ItemData): Result<ItemDomain> {
    const title = titleOf(data.title);
    if (title.isFailure) {
      return Result.fail(title.error);
    }
    const limits = stockLimitsOf(data);
    if (limits.isFailure) {
      return Result.fail(limits.error);
    }

    const domain = new ItemDomain(
      {
        id: this.ctx.id.generate<'Item'>(),
        title: title.value,
        category_id: data.category_id,
        min_sku: limits.value.min_sku,
        max_sku: limits.value.max_sku,
        variants: [],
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
