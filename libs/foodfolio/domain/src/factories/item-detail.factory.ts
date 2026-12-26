import {
  Result,
  type DomainContext,
  type Factory,
} from '@toxictoast/shared-kernel';
import type { ItemDetailAnemic } from '../anemics/index.js';
import type { ItemDetailData } from '../data/index.js';
import { ItemDetailDomain } from '../domains/index.js';
import { artNoOf, priceOf } from '../functions/index.js';

/** ein Eintrag pro Packung; mehrere aus einem Kauf legt der Use Case an */
export class ItemDetailFactory implements Factory<
  ItemDetailAnemic,
  ItemDetailDomain,
  ItemDetailData
> {
  constructor(private readonly ctx: DomainContext) {}

  reconstitute(anemic: ItemDetailAnemic): ItemDetailDomain {
    return new ItemDetailDomain({ ...anemic }, this.ctx);
  }

  constitute(domain: ItemDetailDomain): ItemDetailAnemic {
    return domain.toAnemic();
  }

  createDomain(data: ItemDetailData): Result<ItemDetailDomain> {
    const price = priceOf(data.price);
    if (price.isFailure) {
      return Result.fail(price.error);
    }
    const artNo = artNoOf(data.art_no);
    if (artNo.isFailure) {
      return Result.fail(artNo.error);
    }

    const now = this.ctx.date.now();
    const domain = new ItemDetailDomain(
      {
        id: this.ctx.id.generate<'ItemDetail'>(),
        item_id: data.item_id,
        variant_id: data.variant_id,
        location_id: data.location_id,
        item_title: data.item_title,
        variant_title: data.variant_title,
        location_title: data.location_title,
        warehouse_id: data.warehouse_id,
        price: price.value,
        art_no: artNo.value,
        returnable: data.returnable,
        purchased_at: data.purchased_at ?? now,
        expires_at: data.expires_at,
        opened_at: null,
        consumed_at: null,
        discarded_at: null,
        expiry_warned_at: null,
        expired_warned_at: null,
        created_at: now,
        updated_at: null,
        deleted_at: null,
      },
      this.ctx,
    );
    domain.purchase();
    return Result.ok(domain);
  }
}
