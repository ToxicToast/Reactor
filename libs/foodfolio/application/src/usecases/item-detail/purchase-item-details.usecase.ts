import type {
  DomainPersistence,
  UseCase,
} from '@toxictoast/shared-application';
import {
  quantityOf,
  type ItemDetailAnemic,
  type ItemDetailDomain,
  type ItemDetailFactory,
  type ItemDetailRepository,
  type ItemRepository,
  type LocationRepository,
  type WarehouseRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import type { PurchaseItemDetailsInput } from '../../data/index.js';
import { ensurePurchaseRefs } from '../../functions/index.js';

/** ein Kauf legt je Packung einen Eintrag an, alle in einer Transaktion */
export class PurchaseItemDetailsUseCase implements UseCase<
  PurchaseItemDetailsInput,
  Array<ItemDetailAnemic>
> {
  constructor(
    private readonly factory: ItemDetailFactory,
    private readonly details: ItemDetailRepository,
    private readonly items: ItemRepository,
    private readonly locations: LocationRepository,
    private readonly warehouses: WarehouseRepository,
    private readonly persistence: DomainPersistence,
  ) {}

  async execute(
    input: PurchaseItemDetailsInput,
  ): Promise<Result<Array<ItemDetailAnemic>>> {
    const quantity = quantityOf(input.quantity);
    if (quantity.isFailure) {
      return Result.fail(quantity.error);
    }
    const titles = await ensurePurchaseRefs(
      input,
      this.items,
      this.locations,
      this.warehouses,
    );
    if (titles.isFailure) {
      return Result.fail(titles.error);
    }

    const domains: Array<ItemDetailDomain> = [];
    for (let index = 0; index < quantity.value; index++) {
      const created = this.factory.createDomain({
        ...input,
        ...titles.value,
      });
      if (created.isFailure) {
        return Result.fail(created.error);
      }
      domains.push(created.value);
    }
    return this.persistence.persistAll(domains, this.details);
  }
}
