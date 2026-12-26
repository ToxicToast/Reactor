import {
  Result,
  type DomainContext,
  type Factory,
} from '@toxictoast/shared-kernel';
import type { ShoppingEntryAnemic } from '../anemics/index.js';
import type { ShoppingEntryData } from '../data/index.js';
import { ShoppingEntryDomain } from '../domains/index.js';
import { quantityOf, shoppingTargetOf } from '../functions/index.js';

export class ShoppingEntryFactory implements Factory<
  ShoppingEntryAnemic,
  ShoppingEntryDomain,
  ShoppingEntryData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: ShoppingEntryAnemic): ShoppingEntryDomain {
    return new ShoppingEntryDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: ShoppingEntryDomain): ShoppingEntryAnemic {
    return domain.toAnemic();
  }

  createDomain(data: ShoppingEntryData): Result<ShoppingEntryDomain> {
    const target = shoppingTargetOf(data);
    if (target.isFailure) {
      return Result.fail(target.error);
    }
    const quantity = quantityOf(data.quantity);
    if (quantity.isFailure) {
      return Result.fail(quantity.error);
    }

    const domain = new ShoppingEntryDomain(
      {
        id: this.ctx.id.generate<'ShoppingEntry'>(),
        title: target.value.title,
        item_id: target.value.item_id,
        quantity: quantity.value,
        done_at: null,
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
