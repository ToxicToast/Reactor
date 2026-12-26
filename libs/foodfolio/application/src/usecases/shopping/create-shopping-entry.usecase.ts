import {
  ensureExists,
  type DomainPersistence,
  type UseCase,
} from '@toxictoast/shared-application';
import type {
  ItemRepository,
  ShoppingEntryAnemic,
  ShoppingEntryData,
  ShoppingEntryFactory,
  ShoppingEntryRepository,
} from '@toxictoast/foodfolio-domain';
import { Result } from '@toxictoast/shared-kernel';
import { FOODFOLIO_NAMES } from '../../constants/index.js';

export class CreateShoppingEntryUseCase implements UseCase<
  ShoppingEntryData,
  ShoppingEntryAnemic
> {
  constructor(
    private readonly factory: ShoppingEntryFactory,
    private readonly entries: ShoppingEntryRepository,
    private readonly items: ItemRepository,
    private readonly persistence: DomainPersistence,
  ) {}

  async execute(data: ShoppingEntryData): Promise<Result<ShoppingEntryAnemic>> {
    const item = await ensureExists(
      this.items,
      FOODFOLIO_NAMES.ITEM,
      data.item_id,
    );
    if (item.isFailure) {
      return Result.fail(item.error);
    }
    const created = this.factory.createDomain(data);
    if (created.isFailure) {
      return Result.fail(created.error);
    }
    return this.persistence.persist(created.value, this.entries);
  }
}
